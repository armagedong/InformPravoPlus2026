-- CreateEnum
CREATE TYPE "RequestDinKind" AS ENUM ('MAIN', 'ADDON');

-- CreateTable
CREATE TABLE "RequestDinAssignment" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "kind" "RequestDinKind" NOT NULL,
    "systemCode" TEXT NOT NULL,
    "distributionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RequestDinAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RequestDinAssignment_requestId_kind_idx" ON "RequestDinAssignment"("requestId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "RequestDinAssignment_requestId_kind_systemCode_key" ON "RequestDinAssignment"("requestId", "kind", "systemCode");

-- CreateIndex
CREATE UNIQUE INDEX "RequestDinAssignment_requestId_distributionId_key" ON "RequestDinAssignment"("requestId", "distributionId");

-- AddForeignKey
ALTER TABLE "RequestDinAssignment" ADD CONSTRAINT "RequestDinAssignment_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "Request"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestDinAssignment" ADD CONSTRAINT "RequestDinAssignment_distributionId_fkey" FOREIGN KEY ("distributionId") REFERENCES "Distribution"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
