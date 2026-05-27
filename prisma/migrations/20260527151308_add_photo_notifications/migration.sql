-- AlterTable
ALTER TABLE "Event" ALTER COLUMN "googleDriveFolderId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "PhotoNotification" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),

    CONSTRAINT "PhotoNotification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PhotoNotification_email_eventId_key" ON "PhotoNotification"("email", "eventId");

-- AddForeignKey
ALTER TABLE "PhotoNotification" ADD CONSTRAINT "PhotoNotification_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
