import type { Metadata } from "next";
import { NewYearExperience } from "@/app/components/newyear/NewYearExperience";
import { NEW_YEAR } from "@/lib/newYear/countdown";

export const metadata: Metadata = {
  title: `Countdown to ${NEW_YEAR} | Bridge Daily`,
  description: `Count down to ${NEW_YEAR} with Bridge Daily.`,
};

export default function NewYearPage() {
  return <NewYearExperience />;
}
