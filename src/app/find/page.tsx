import { redirect } from "next/navigation";
import { CardForm } from "@/components/card-form";
import { currentCardId } from "@/lib/session";
import { countVisit } from "@/lib/visits";

export const metadata = { title: "Find my twin" };

export default async function FindPage() {
  if (await currentCardId()) redirect("/me");
  await countVisit("find");
  return <div className="pt-6"><CardForm /></div>;
}
