import { NextRequest, NextResponse } from "next/server";
import { verifyOrganizerJWT } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const payload = verifyOrganizerJWT(request);
    if (!payload) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const events = await prisma.event.findMany({
      orderBy: { date: 'desc' },
      include: {
        _count: {
          select: { attendees: true },
        },
        attendees: {
          select: {
            isCheckedIn: true,
          },
        },
      },
    });

    return NextResponse.json({ events });
  } catch (error) {
    console.error("Fetch events error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = verifyOrganizerJWT(request);
    if (!payload) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, date, time, location } = body;

    if (!name || !date || !time || !location) {
      return NextResponse.json(
        { error: "Name, date, time, and location are required" },
        { status: 400 }
      );
    }

    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) {
      return NextResponse.json({ error: "Invalid date" }, { status: 400 });
    }

    // there's only ever one live event — new ones go live only if nothing else is
    const liveCount = await prisma.event.count({ where: { isActive: true, isCompleted: false } });

    const event = await prisma.event.create({
      data: {
        name: String(name).trim(),
        description: description?.trim() || null,
        date: parsed,
        time: String(time).trim(),
        location: String(location).trim(),
        isActive: liveCount === 0,
        ...(typeof body.isFormOpen === "boolean" && { isFormOpen: body.isFormOpen }),
      },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    console.error("Create event error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
