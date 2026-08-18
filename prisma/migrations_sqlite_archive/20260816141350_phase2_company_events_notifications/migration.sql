-- AlterTable
ALTER TABLE "Announcement" ADD COLUMN "category" TEXT;

-- AlterTable
ALTER TABLE "Course" ADD COLUMN "targetRegimes" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN "cnpj" TEXT;
ALTER TABLE "User" ADD COLUMN "companyName" TEXT;
ALTER TABLE "User" ADD COLUMN "notificationsCheckedAt" DATETIME;
ALTER TABLE "User" ADD COLUMN "taxRegime" TEXT;

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "startsAt" DATETIME NOT NULL,
    "isOnline" BOOLEAN NOT NULL DEFAULT true,
    "location" TEXT,
    "meetingUrl" TEXT,
    "recordingUrl" TEXT,
    "courseId" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Event_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Event_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
