import { redirect } from "next/navigation";

// everyone across all events is on the Hackers page now
export default function AttendeesPage() {
  redirect("/organizer/hackers");
}
