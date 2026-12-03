import { redirect } from "next/navigation";
import { CardForm, type FormState } from "@/components/card-form";
import { loadCardForEdit } from "@/lib/cards";
import { currentCardId } from "@/lib/session";

export const metadata = { title: "Edit my card", robots: { index: false } };

export default async function EditPage() {
  const id = await currentCardId();
  if (!id) redirect("/find");
  const data = await loadCardForEdit(id);
  if (!data) redirect("/find");
  const { c, artists } = data;
  const side = (p: "self" | "twin", k: "s" | "t") => ({
    city: { id: c[`${p}_city_id`], name: c[`${k}_name`], region: c[`${k}_region`], country: "", country_name: c[`${k}_country`] },
    age: String(c[`${p}_age`]), sign: c[`${p}_sign`], time: c[`${p}_time`] ?? "", joined: c[`${p}_joined`] ? String(c[`${p}_joined`]) : "", month: c[`${p}_joined_month`] ? String(c[`${p}_joined_month`]) : "",
  });
  const twin = side("twin", "t"), self = side("self", "s");
  // Country codes are only used to warn about same-country pairs; country names work the same.
  twin.city.country = twin.city.country_name; self.city.country = self.city.country_name;
  const initial: FormState = {
    twin, self, connection: c.connection ?? "", giftSong: c.gift_song ?? "",
    artists: artists as FormState["artists"], nickname: c.nickname ?? "", contact: c.contact ?? "",
    publicBoard: c.public_board, nearTwins: c.near_twins, over18: true,
  };
  return <div className="pt-6"><CardForm initial={initial} mode="edit" /></div>;
}
