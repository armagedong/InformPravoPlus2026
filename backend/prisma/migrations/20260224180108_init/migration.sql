-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'MANAGER', 'OPERATOR');

-- CreateEnum
CREATE TYPE "DistributionType" AS ENUM ('MAIN', 'ADDON');

-- CreateEnum
CREATE TYPE "SystemKind" AS ENUM ('BUHGALTER', 'YURIST', 'BUDGET', 'UNIVERSAL', 'ZDRAVOHRANENIE');

-- CreateEnum
CREATE TYPE "SystemClassification" AS ENUM ('OPTIMAL', 'BAZOVYJ', 'PROF_OPTIMAL');

-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('NEW', 'SCHEDULED', 'IN_PROGRESS', 'DONE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Addon" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "requiresDistribution" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Addon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Distribution" (
    "id" TEXT NOT NULL,
    "code" INTEGER NOT NULL,
    "type" "DistributionType" NOT NULL,
    "systemKind" "SystemKind" NOT NULL,
    "classification" "SystemClassification" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Distribution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Request" (
    "id" TEXT NOT NULL,
    "managerId" TEXT NOT NULL,
    "operatorId" TEXT,
    "orgName" TEXT NOT NULL,
    "federalRegNumber" TEXT NOT NULL,
    "clientEmail" TEXT NOT NULL,
    "installDate" TIMESTAMP(3) NOT NULL,
    "systemKind" "SystemKind" NOT NULL,
    "systemClassification" "SystemClassification" NOT NULL,
    "status" "RequestStatus" NOT NULL DEFAULT 'NEW',
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Request_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RequestAddon" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "addonId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RequestAddon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DistributionBooking" (
    "id" TEXT NOT NULL,
    "distributionId" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DistributionBooking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Addon_code_key" ON "Addon"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Distribution_code_key" ON "Distribution"("code");

-- CreateIndex
CREATE INDEX "Request_managerId_installDate_idx" ON "Request"("managerId", "installDate");

-- CreateIndex
CREATE INDEX "Request_operatorId_installDate_idx" ON "Request"("operatorId", "installDate");

-- CreateIndex
CREATE INDEX "Request_status_installDate_idx" ON "Request"("status", "installDate");

-- CreateIndex
CREATE INDEX "RequestAddon_requestId_idx" ON "RequestAddon"("requestId");

-- CreateIndex
CREATE INDEX "RequestAddon_addonId_idx" ON "RequestAddon"("addonId");

-- CreateIndex
CREATE UNIQUE INDEX "RequestAddon_requestId_addonId_key" ON "RequestAddon"("requestId", "addonId");

-- CreateIndex
CREATE INDEX "DistributionBooking_distributionId_startAt_endAt_idx" ON "DistributionBooking"("distributionId", "startAt", "endAt");

-- CreateIndex
CREATE INDEX "DistributionBooking_requestId_idx" ON "DistributionBooking"("requestId");

-- CreateIndex
CREATE INDEX "DistributionBooking_status_endAt_idx" ON "DistributionBooking"("status", "endAt");

-- CreateIndex
CREATE INDEX "DistributionBooking_endAt_idx" ON "DistributionBooking"("endAt");

-- AddForeignKey
ALTER TABLE "Request" ADD CONSTRAINT "Request_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Request" ADD CONSTRAINT "Request_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestAddon" ADD CONSTRAINT "RequestAddon_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "Request"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestAddon" ADD CONSTRAINT "RequestAddon_addonId_fkey" FOREIGN KEY ("addonId") REFERENCES "Addon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DistributionBooking" ADD CONSTRAINT "DistributionBooking_distributionId_fkey" FOREIGN KEY ("distributionId") REFERENCES "Distribution"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DistributionBooking" ADD CONSTRAINT "DistributionBooking_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "Request"("id") ON DELETE CASCADE ON UPDATE CASCADE;
