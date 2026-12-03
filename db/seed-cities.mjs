// Usage: node --env-file=.env.local db/seed-cities.mjs <geonames-dir>
// <geonames-dir> must contain cities15000.txt, admin1.txt, countryInfo.txt (GeoNames, CC BY 4.0).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { neon } from "@neondatabase/serverless";

const dir = process.argv[2];
if (!dir) throw new Error("pass the geonames directory");
const sql = neon(process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL);

const lines = (f) => readFileSync(join(dir, f), "utf8").split("\n").filter((l) => l && !l.startsWith("#"));

const countries = new Map(lines("countryInfo.txt").map((l) => { const p = l.split("\t"); return [p[0], p[4]]; }));
const regions = new Map(lines("admin1.txt").map((l) => { const p = l.split("\t"); return [p[0], p[1]]; }));

const rows = lines("cities15000.txt").map((l) => {
  const p = l.split("\t");
  return {
    id: Number(p[0]), name: p[1], ascii: p[2] || p[1],
    region: regions.get(`${p[8]}.${p[10]}`) ?? null,
    country: p[8], country_name: countries.get(p[8]) ?? p[8],
    lat: Number(p[4]), lng: Number(p[5]), population: Number(p[14]) || 0,
  };
}).filter((r) => r.country.length === 2);

console.log(`inserting ${rows.length} cities`);
for (let i = 0; i < rows.length; i += 2000) {
  const c = rows.slice(i, i + 2000);
  const col = (k) => c.map((r) => r[k]);
  await sql.query(
    `insert into cities (id,name,ascii,region,country,country_name,lat,lng,population)
     select * from unnest($1::int[],$2::text[],$3::text[],$4::text[],$5::text[],$6::text[],$7::float8[],$8::float8[],$9::int[])
     on conflict (id) do nothing`,
    [col("id"), col("name"), col("ascii"), col("region"), col("country"), col("country_name"), col("lat"), col("lng"), col("population")],
  );
  process.stdout.write(".");
}
console.log("\ndone");
