import { redirect } from "next/navigation";

// attendee management lives on the event page now
export default async function EventAttendeesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/organizer/events/${id}`);
}
