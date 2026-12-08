"use client";

import { useSyncExternalStore } from "react";
import TicketView from "../components/TicketView";

// ticket token is saved in a cookie after RSVP
const readToken = () => {
  const c = document.cookie.split(";").find((x) => x.trim().startsWith("ticketToken="));
  return c ? decodeURIComponent(c.split("=")[1]) : "";
};

export default function DashboardPage() {
  const token = useSyncExternalStore(() => () => {}, readToken, () => null);
  if (token === null) return null; // server render
  return <TicketView token={token || null} />;
}
