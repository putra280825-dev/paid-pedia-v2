-- CreateTable
CREATE TABLE "public"."PaymentSetting" (
    "id" TEXT NOT NULL,
    "qrisImage" TEXT,
    "danaNumber" TEXT,
    "danaName" TEXT,
    "bcaNumber" TEXT,
    "bcaName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentSetting_pkey" PRIMARY KEY ("id")
);
