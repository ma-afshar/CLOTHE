-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "descriptionFa" TEXT;

-- Backfill the stock seed descriptions with a Persian equivalent built from the Persian product name.
UPDATE "Product"
SET "descriptionFa" = "nameFa" || ' ممتاز از کالکشن مادر استایل'
WHERE "nameFa" IS NOT NULL
  AND "descriptionFa" IS NULL
  AND "description" ~ '^Premium .+ from the Madar Style collection\.$';
