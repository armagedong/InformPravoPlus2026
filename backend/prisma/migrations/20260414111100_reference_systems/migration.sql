-- AlterTable
ALTER TABLE "Distribution" ADD COLUMN     "addonGroupId" TEXT;

-- CreateTable
CREATE TABLE "MainSystem" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "systemKind" "SystemKind",
    "classification" "SystemClassification",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MainSystem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AddonGroup" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AddonGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AddonSystem" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AddonSystem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MainSystem_code_key" ON "MainSystem"("code");

-- CreateIndex
CREATE INDEX "MainSystem_isActive_idx" ON "MainSystem"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "AddonGroup_code_key" ON "AddonGroup"("code");

-- CreateIndex
CREATE UNIQUE INDEX "AddonSystem_code_key" ON "AddonSystem"("code");

-- CreateIndex
CREATE INDEX "AddonSystem_groupId_isActive_idx" ON "AddonSystem"("groupId", "isActive");

-- AddForeignKey
ALTER TABLE "Distribution" ADD CONSTRAINT "Distribution_addonGroupId_fkey" FOREIGN KEY ("addonGroupId") REFERENCES "AddonGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AddonSystem" ADD CONSTRAINT "AddonSystem_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "AddonGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
