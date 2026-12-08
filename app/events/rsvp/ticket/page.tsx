"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import TicketView from "@/app/components/TicketView";

function Ticket() {
  const token = useSearchParams().get("token");
  return <TicketView token={token} />;
}

export default function TicketPage() {
  return (
    <Suspense>
      <Ticket />
    </Suspense>
  );
}
