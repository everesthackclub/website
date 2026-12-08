import { prisma } from "@/app/lib/prisma";

// live club numbers, shared by the home and sponsor pages
export async function getClubStats() {
  try {
    const [sessions, people, checkIns, classes] = await Promise.all([
      prisma.event.count({ where: { OR: [{ isCompleted: true }, { date: { lt: new Date() } }] } }),
      prisma.attendee.groupBy({ by: ["email"] }).then((r) => r.length),
      prisma.attendee.count({ where: { isCheckedIn: true } }),
      prisma.attendee.groupBy({ by: ["class"] }).then((r) => r.length),
    ]);
    return { sessions, people, checkIns, classes };
  } catch (e) {
    console.error("club stats:", e);
    return null;
  }
}
