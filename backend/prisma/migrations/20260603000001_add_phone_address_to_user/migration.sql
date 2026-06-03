-- AlterTable: Add phone and address columns to User (nullable to support existing rows)
ALTER TABLE "User" ADD COLUMN "phone" TEXT;
ALTER TABLE "User" ADD COLUMN "address" TEXT;
