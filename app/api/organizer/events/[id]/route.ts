import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { verifyOrganizerJWT } from '@/app/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = verifyOrganizerJWT(request);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        _count: {
          select: { attendees: true }
        },
        attendees: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            class: true,
            section: true,
            isCheckedIn: true,
            isApproved: true,
            checkedInAt: true,
            createdAt: true
          }
        }
      }
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    return NextResponse.json({ event });
  } catch (error) {
    console.error('Get event error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch event' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = verifyOrganizerJWT(request);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, description, time, location, isActive } = body;
    const rawDate = body.date ?? body.eventDate;

    let date: Date | undefined;
    if (rawDate !== undefined) {
      date = new Date(rawDate);
      if (isNaN(date.getTime())) {
        return NextResponse.json({ error: 'Invalid date' }, { status: 400 });
      }
    }
    for (const [k, v] of Object.entries({ name, time, location })) {
      if (v !== undefined && (typeof v !== 'string' || !v.trim())) {
        return NextResponse.json({ error: `${k} can't be empty` }, { status: 400 });
      }
    }

    const existing = await prisma.event.findUnique({ where: { id }, select: { isCompleted: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }
    if (isActive === true && existing.isCompleted) {
      return NextResponse.json({ error: 'Reopen the event before making it live' }, { status: 400 });
    }

    // only one live event at a time
    if (isActive === true) {
      await prisma.event.updateMany({
        where: { id: { not: id } },
        data: { isActive: false }
      });
    }

    const event = await prisma.event.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(date && { date }),
        ...(time !== undefined && { time: time.trim() }),
        ...(location !== undefined && { location: location.trim() }),
        ...(typeof isActive === 'boolean' && { isActive })
      }
    });

    return NextResponse.json({ event });
  } catch (error) {
    console.error('Update event error:', error);
    return NextResponse.json(
      { error: 'Failed to update event' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyOrganizerJWT(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    // attendees cascade-delete via the schema
    await prisma.event.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if ((error as { code?: string })?.code === 'P2025') {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }
    console.error('Delete event error:', error);
    return NextResponse.json({ error: 'Failed to delete event' }, { status: 500 });
  }
}
