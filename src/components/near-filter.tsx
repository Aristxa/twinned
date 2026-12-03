"use client";
import { useRouter } from "next/navigation";
import { CityPicker, type City } from "./city-picker";

export function NearFilter({ scope, city }: { scope: string; city: City | null }) {
  const router = useRouter();
  const go = (q: string) => router.push(`/me${q}#near`, { scroll: false });
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        {[["all", "Everywhere"], ["mine", "My country"], ["twin", "My twin's country"]].map(([k, label]) => (
          <button key={k} className="chip" aria-pressed={scope === k && !city} onClick={() => go(k === "all" ? "" : `?scope=${k}`)}>{label}</button>
        ))}
      </div>
      <div className="max-w-sm">
        <CityPicker value={city} placeholder="Or search a city"
          onChange={(c) => c && go(`?city=${c.id}`)} />
      </div>
    </div>
  );
}
