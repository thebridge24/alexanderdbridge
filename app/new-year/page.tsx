import type { Metadata } from "next";
import { NewYearExperience } from "@/app/components/newyear/NewYearExperience";
import { NEW_YEAR } from "@/lib/newYear/countdown";

const title = `Countdown to ${NEW_YEAR} | Bridge Daily`;
const description = `Count down to ${NEW_YEAR} live with believers around the world. Send a New Year wish.`;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function NewYearPage() {
  return <NewYearExperience />;
}
