import { NextRequest, NextResponse } from "next/server";
import { verifyOrganizerJWT } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    // Verify organizer authentication
    const payload = verifyOrganizerJWT(request);

    if (!payload) {
      return NextResponse.json(
        { error: "Not authenticated. Please log in." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { ticketToken, ticketNumber, eventId } = body;

    if (!ticketToken && !ticketNumber) {
      return NextResponse.json(
        { error: "Ticket token or ticket number is required" },
        { status: 400 }
      );
    }

    if (!eventId) {
      return NextResponse.json(
        { error: "Event ID is required" },
        { status: 400 }
      );
    }

    // one query to find the ticket, one atomic update — nothing else touches the DB
    const pick = {
      id: true, firstName: true, lastName: true, email: true, phone: true, class: true, section: true,
      eventId: true, isApproved: true, isCheckedIn: true, checkedInAt: true,
    } as const;
    let attendee;
    if (ticketToken) {
      // scanned QR → full token (unique, indexed)
      const found = await prisma.attendee.findUnique({ where: { ticketToken: String(ticketToken) }, select: pick });
      attendee = found && found.eventId === eventId ? found : null;
    } else {
      // typed ticket number (the "#F4C7086A" printed on the ticket) = first 8 chars of the token
      const code = String(ticketNumber).replace(/[^0-9a-z]/gi, "").toLowerCase();
      if (code.length < 6 || code.length > 12) {
        return NextResponse.json({ error: "Ticket number looks wrong", message: "It's the 8-character code under the QR, like #F4C7086A." }, { status: 400 });
      }
      const matches = await prisma.attendee.findMany({ where: { eventId, ticketToken: { startsWith: code } }, select: pick, take: 2 });
      if (matches.length > 1) {
        return NextResponse.json({ error: "More than one match", message: "Type all 8 characters of the ticket number." }, { status: 400 });
      }
      attendee = matches[0];
    }

    if (!attendee) {
      return NextResponse.json(
        { error: "Invalid ticket. Attendee not found." },
        { status: 404 }
      );
    }

    if (!attendee.isApproved) {
      return NextResponse.json(
        {
          error: "Not approved",
          message: `${attendee.firstName} ${attendee.lastName}'s RSVP was revoked by an organizer.`,
          attendee: { firstName: attendee.firstName, lastName: attendee.lastName },
        },
        { status: 403 }
      );
    }

    // Check if already checked in
    if (attendee.isCheckedIn) {
      return NextResponse.json(
        {
          error: "Already checked in",
          message: `${attendee.firstName} ${attendee.lastName} was already checked in at ${new Date(
            attendee.checkedInAt!
          ).toLocaleString()}.`,
          attendee: {
            firstName: attendee.firstName,
            lastName: attendee.lastName,
            email: attendee.email,
            class: attendee.class,
            section: attendee.section,
            checkedInAt: attendee.checkedInAt,
          },
        },
        { status: 409 }
      );
    }

    // Check in the attendee
    // only flips if still not checked in, so two scanners can't both "win"
    const { count } = await prisma.attendee.updateMany({
      where: { id: attendee.id, isCheckedIn: false },
      data: {
        isCheckedIn: true,
        checkedInAt: new Date(),
        checkedInBy: payload.organizerId,
      },
    });
    if (count === 0) {
      return NextResponse.json(
        { error: "Already checked in", attendee: { firstName: attendee.firstName, lastName: attendee.lastName } },
        { status: 409 }
      );
    }
    const checkedInAt = new Date();

    return NextResponse.json(
      {
        success: true,
        message: "Check-in successful!",
        attendee: {
          id: attendee.id,
          firstName: attendee.firstName,
          lastName: attendee.lastName,
          class: attendee.class,
          section: attendee.section,
          checkedInAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Check-in error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
