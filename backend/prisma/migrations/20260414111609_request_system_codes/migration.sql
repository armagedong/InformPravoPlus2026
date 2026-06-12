-- AlterTable
ALTER TABLE "Request" ADD COLUMN     "addonSystemCodes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "mainSystemCode" TEXT;
