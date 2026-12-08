import { renderCard } from "./_og/card";

export const alt = "Everest Hack Club: a student coding club in Biratnagar, Nepal. Build. Break. Learn.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderCard({
    kicker: "Official Hack Club chapter",
    title: ["everest", "hack club"],
    subtitle: "Students building websites, games & real projects together, every week.",
    chips: ["Free to join", "Weekly sessions", "Biratnagar, Nepal"],
  });
}
