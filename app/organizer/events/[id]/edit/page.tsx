"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Page, PageHeader, Loader, Card, Empty } from "../../../ui";
import EventForm, { EventFormValues, toDateInput } from "../../../_components/EventForm";

export default function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [initial, setInitial] = useState<EventFormValues | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/organizer/events/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const e = data?.event;
        if (e)
          setInitial({ name: e.name, description: e.description ?? "", date: toDateInput(e.date), time: e.time, location: e.location });
      })
      .finally(() => setLoading(false));
  }, [id]);

  const save = async (v: EventFormValues) => {
    try {
      const res = await fetch(`/api/organizer/events/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: v.name, description: v.description, date: `${v.date}T12:00:00.000Z`, time: v.time, location: v.location }),
      });
      const data = await res.json();
      if (!res.ok) return data.error || "Couldn't save changes";
      router.push(`/organizer/events/${id}?saved=1`);
      return null;
    } catch {
      return "Network error — try again.";
    }
  };

  if (loading) return <Loader label="Loading event…" />;

  return (
    <Page>
      <div className="max-w-2xl">
        <PageHeader back={{ href: `/organizer/events/${id}`, label: "Back to event" }} title="Edit event" />
        {initial ? (
          <EventForm initial={initial} submitLabel="Save changes" cancelHref={`/organizer/events/${id}`} onSubmit={save} />
        ) : (
          <Card><Empty title="Event not found" /></Card>
        )}
      </div>
    </Page>
  );
}
