"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ORGANIZER_COOKIE_NAME, verifyOrganizerToken } from "../lib/auth";
import { prisma } from "../lib/prisma";
import { LAST_STAGE } from "./stages";

export type SaveProgressResult = { ok: true; coveredThrough: number } | { ok: false; error: string };

/** Move the guide's "we are here" bookmark. Admins only. */
export async function saveClubProgress(coveredThrough: number): Promise<SaveProgressResult> {
  const payload = verifyOrganizerToken((await cookies()).get(ORGANIZER_COOKIE_NAME)?.value);
  if (!payload) return { ok: false, error: "You’re not logged in. Log in at /organizer/login first." };

  const organizer = await prisma.organizer.findUnique({
    where: { id: payload.organizerId },
    select: { name: true, role: true },
  });
  if (organizer?.role !== "admin") return { ok: false, error: "Only admin accounts can change club progress." };

  if (!Number.isInteger(coveredThrough) || coveredThrough < 0 || coveredThrough > LAST_STAGE) {
    return { ok: false, error: "That isn’t a valid stage." };
  }

  try {
    await prisma.clubProgress.upsert({
      where: { id: "club" },
      update: { coveredThrough, updatedBy: organizer.name },
      create: { id: "club", coveredThrough, updatedBy: organizer.name },
    });
  } catch (error) {
    console.error("Could not save club progress:", error);
    return { ok: false, error: "Couldn’t save to the database. Try again in a moment." };
  }

  revalidatePath("/guide");
  return { ok: true, coveredThrough };
}
