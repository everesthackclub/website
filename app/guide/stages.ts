/**
 * The guide's course, in teaching order. ClubProgress.coveredThrough is an
 * index into this list: everything up to and including it has been taught.
 */
export const STAGES = [
  {
    key: "setup",
    label: "setup",
    icon: "🛠️",
    color: "#65c3b5",
    covered: ["Git installed and set up", "GitHub account", "Hackatime linked"],
  },
  {
    key: "html-css",
    label: "html & css",
    icon: "📄",
    color: "#5e6fe5",
    covered: [
      "A basic HTML file",
      "CSS file linked to HTML",
      "An image on the page",
      "Image width",
      "Centering with text-align",
      "Background and text colors",
      "A new font",
    ],
  },
  {
    key: "more-css",
    label: "more css",
    icon: "📦",
    color: "#5e6fe5",
    covered: ["Grouping with div", "class and id", "Padding and margin", "A profile card"],
  },
  {
    key: "javascript",
    label: "javascript",
    icon: "⚡",
    color: "#e11d48",
    covered: ["Variables and data types", "Functions", "if / else and loops", "Changing the page", "Button clicks"],
  },
  {
    key: "ship",
    label: "ship it",
    icon: "🚀",
    color: "#65c3b5",
    covered: ["Code pushed to GitHub", "Site live on GitHub Pages"],
  },
  {
    key: "waffles",
    label: "waffles",
    icon: "🧇",
    color: "#f59e0b",
    covered: ["Waffles project built and submitted"],
  },
] as const;

export const LAST_STAGE = STAGES.length - 1;

/** what the guide shows when the database has nothing (or can't be reached) */
export const DEFAULT_COVERED_THROUGH = 1;

export function clampStage(n: number) {
  return Math.max(0, Math.min(LAST_STAGE, Math.trunc(n)));
}
