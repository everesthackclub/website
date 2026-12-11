import { prisma } from "../lib/prisma";
import { DEFAULT_COVERED_THROUGH, clampStage } from "./stages";

export type ClubProgressInfo = {
  coveredThrough: number;
  updatedAt: Date | null;
  updatedBy: string | null;
};

/** Read the club's progress. Never throws: the guide still renders if the DB is down. */
export async function getClubProgress(): Promise<ClubProgressInfo> {
  try {
    const row = await prisma.clubProgress.findUnique({ where: { id: "club" } });
    if (row) {
      return {
        coveredThrough: clampStage(row.coveredThrough),
        updatedAt: row.updatedAt,
        updatedBy: row.updatedBy,
      };
    }
  } catch (error) {
    console.error("Could not read club progress:", error);
  }
  return { coveredThrough: DEFAULT_COVERED_THROUGH, updatedAt: null, updatedBy: null };
}
