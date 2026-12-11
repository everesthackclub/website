-- CreateTable
CREATE TABLE "ClubProgress" (
    "id" TEXT NOT NULL DEFAULT 'club',
    "coveredThrough" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,

    CONSTRAINT "ClubProgress_pkey" PRIMARY KEY ("id")
);
