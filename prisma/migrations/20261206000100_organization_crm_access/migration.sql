-- AlterTable
ALTER TABLE "Team" ADD COLUMN     "organizationId" TEXT;

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'OTHER',
ADD COLUMN     "checksum" TEXT,
ADD COLUMN     "publishedAt" TIMESTAMP(3),
ADD COLUMN     "reviewStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "supersedesId" TEXT,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE "PartnershipRequest" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "applicantUserId" TEXT NOT NULL,
    "applicantOrganizationId" TEXT,
    "targetOrganizationId" TEXT NOT NULL,
    "requestedPermissions" TEXT NOT NULL DEFAULT '["catalog.read","inventory.read","documents.read"]',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "message" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PartnershipRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectAccessGrant" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "organizationId" TEXT,
    "userId" TEXT,
    "permissions" TEXT NOT NULL DEFAULT '[]',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "grantedById" TEXT NOT NULL,
    "requestId" TEXT,
    "expiresAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectAccessGrant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PartnershipRequest_targetOrganizationId_status_createdAt_idx" ON "PartnershipRequest"("targetOrganizationId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "PartnershipRequest_applicantUserId_status_createdAt_idx" ON "PartnershipRequest"("applicantUserId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "PartnershipRequest_applicantOrganizationId_status_idx" ON "PartnershipRequest"("applicantOrganizationId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "PartnershipRequest_projectId_applicantUserId_applicantOrgan_key" ON "PartnershipRequest"("projectId", "applicantUserId", "applicantOrganizationId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectAccessGrant_requestId_key" ON "ProjectAccessGrant"("requestId");

-- CreateIndex
CREATE INDEX "ProjectAccessGrant_projectId_organizationId_status_idx" ON "ProjectAccessGrant"("projectId", "organizationId", "status");

-- CreateIndex
CREATE INDEX "ProjectAccessGrant_projectId_userId_status_idx" ON "ProjectAccessGrant"("projectId", "userId", "status");

-- CreateIndex
CREATE INDEX "Team_organizationId_idx" ON "Team"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "Team_organizationId_name_key" ON "Team"("organizationId", "name");

-- CreateIndex
CREATE INDEX "Document_projectId_category_reviewStatus_idx" ON "Document"("projectId", "category", "reviewStatus");

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_supersedesId_fkey" FOREIGN KEY ("supersedesId") REFERENCES "Document"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnershipRequest" ADD CONSTRAINT "PartnershipRequest_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnershipRequest" ADD CONSTRAINT "PartnershipRequest_applicantUserId_fkey" FOREIGN KEY ("applicantUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnershipRequest" ADD CONSTRAINT "PartnershipRequest_applicantOrganizationId_fkey" FOREIGN KEY ("applicantOrganizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnershipRequest" ADD CONSTRAINT "PartnershipRequest_targetOrganizationId_fkey" FOREIGN KEY ("targetOrganizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnershipRequest" ADD CONSTRAINT "PartnershipRequest_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectAccessGrant" ADD CONSTRAINT "ProjectAccessGrant_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectAccessGrant" ADD CONSTRAINT "ProjectAccessGrant_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectAccessGrant" ADD CONSTRAINT "ProjectAccessGrant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectAccessGrant" ADD CONSTRAINT "ProjectAccessGrant_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "PartnershipRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;


ALTER TABLE "ProjectAccessGrant"
  ADD CONSTRAINT "ProjectAccessGrant_exactly_one_beneficiary_check"
  CHECK (("organizationId" IS NOT NULL) <> ("userId" IS NOT NULL));
CREATE UNIQUE INDEX "ProjectAccessGrant_active_project_organization_key"
  ON "ProjectAccessGrant" ("projectId", "organizationId")
  WHERE "organizationId" IS NOT NULL AND "status" = 'ACTIVE' AND "revokedAt" IS NULL;
CREATE UNIQUE INDEX "ProjectAccessGrant_active_project_user_key"
  ON "ProjectAccessGrant" ("projectId", "userId")
  WHERE "userId" IS NOT NULL AND "status" = 'ACTIVE' AND "revokedAt" IS NULL;
CREATE UNIQUE INDEX "PartnershipRequest_pending_agency_key"
  ON "PartnershipRequest" ("projectId", "applicantUserId", "applicantOrganizationId")
  WHERE "applicantOrganizationId" IS NOT NULL AND "status" = 'PENDING';
CREATE UNIQUE INDEX "PartnershipRequest_pending_autonomous_key"
  ON "PartnershipRequest" ("projectId", "applicantUserId")
  WHERE "applicantOrganizationId" IS NULL AND "status" = 'PENDING';
