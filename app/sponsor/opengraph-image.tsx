import { renderCard } from "../_og/card";

export const alt = "Sponsor Everest Hack Club: help feed and equip young builders at Hack Week.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderCard({
    kicker: "Partner with us",
    title: ["fuel the next", "builders of Nepal"],
    subtitle: "Help feed and equip the students who come to build at Hack Week.",
    chips: ["Student-run", "Free for every student", "Hack Week"],
  });
}
