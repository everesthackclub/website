"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Page, PageHeader } from "../../ui";
import EventForm, { emptyEvent, EventFormValues } from "../../_components/EventForm";

function NewEvent() {
  const router = useRouter();
  const sp = useSearchParams();

  // "Duplicate" passes the old event's details in the URL
  const initial: EventFormValues = {
    ...emptyEvent,
    name: sp.get("name") ?? "",
    description: sp.get("description") ?? "",
    time: sp.get("time") ?? "",
    location: sp.get("location") ?? "",
  };

  const create = async (v: EventFormValues) => {
    try {
      const res = await fetch("/api/organizer/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, date: `${v.date}T12:00:00.000Z` }),
      });
      const data = await res.json();
      if (!res.ok) return data.error || "Couldn't create the event";
      router.push(`/organizer/events/${data.event.id}?created=1`);
      return null;
    } catch {
      return "Network error — try again.";
    }
  };

  return (
    <Page>
      <div className="max-w-2xl">
        <PageHeader
          back={{ href: "/organizer/events", label: "Events" }}
          title={sp.get("name") ? "Duplicate event" : "New event"}
          subtitle="You'll get a shareable RSVP link as soon as it's created."
        />
        <EventForm initial={initial} submitLabel="Create event" cancelHref="/organizer/events" onSubmit={create} showFormToggle />
      </div>
    </Page>
  );
}

export default function NewEventPage() {
  return (
    <Suspense>
      <NewEvent />
    </Suspense>
  );
}
