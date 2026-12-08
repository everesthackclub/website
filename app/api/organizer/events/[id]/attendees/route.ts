import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { verifyOrganizerJWT } from "@/app/lib/auth";

// add a walk-in (someone who shows up without RSVPing). skips the "form open" check.
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const payload = verifyOrganizerJWT(request);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const fields = ["firstName", "lastName", "email", "phone", "class", "section"] as const;
    const data: Record<string, string> = {};
    for (const f of fields) {
      const v = typeof body[f] === "string" ? body[f].trim() : "";
      if (!v && f !== "section" && f !== "phone") {
        return NextResponse.json({ error: `${f === "class" ? "Class" : f} is required` }, { status: 400 });
      }
      if (v.length > 120) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
      data[f] = v;
    }
    data.email = data.email.toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const event = await prisma.event.findUnique({ where: { id }, select: { id: true } });
    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

    const checkIn = body.checkIn === true;
    const attendee = await prisma.attendee.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        class: data.class,
        section: data.section,
        eventId: id,
        ...(checkIn && { isCheckedIn: true, checkedInAt: new Date(), checkedInBy: payload.organizerId }),
      },
    });
    return NextResponse.json({ attendee }, { status: 201 });
  } catch (error) {
    if ((error as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "That email is already registered for this event" }, { status: 409 });
    }
    console.error("Add attendee error:", error);
    return NextResponse.json({ error: "Failed to add attendee" }, { status: 500 });
  }
}
