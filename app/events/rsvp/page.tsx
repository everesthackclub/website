import { redirect } from "next/navigation";

// old generic RSVP page — RSVPs are per-event now
export default function RSVPPage() {
  redirect("/events");
}
