-- AlterTable: Add brand column to Product (nullable to support existing rows)
ALTER TABLE "Product" ADD COLUMN "brand" TEXT;
