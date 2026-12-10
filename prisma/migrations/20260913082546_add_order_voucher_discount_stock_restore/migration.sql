/*
  Warnings:

  - Added the required column `subtotal` to the `Order` table.
  - Existing orders are backfilled from their OrderItem data.
*/

-- AlterTable
ALTER TABLE "public"."Order"
ADD COLUMN "discount" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN "stockRestoredAt" TIMESTAMP(3),
ADD COLUMN "subtotal" DECIMAL(12,2),
ADD COLUMN "voucherCode" TEXT;

-- Backfill subtotal for existing orders.
UPDATE "public"."Order" o
SET "subtotal" = COALESCE(
  (
    SELECT SUM(oi."price" * oi."qty")
    FROM "public"."OrderItem" oi
    WHERE oi."orderId" = o."id"
  ),
  o."total"
);

-- Make subtotal required after existing rows have been backfilled.
ALTER TABLE "public"."Order"
ALTER COLUMN "subtotal" SET NOT NULL;