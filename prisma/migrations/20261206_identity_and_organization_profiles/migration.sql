-- Cadastro único por pessoa e vínculos de organização, com dados pessoais cifrados.
-- Alinha Planta.andares ao schema Prisma. A conferência encontrou zero linhas nulas.
UPDATE "Planta" SET "andares" = ARRAY[]::INTEGER[] WHERE "andares" IS NULL;
ALTER TABLE "Planta" ALTER COLUMN "andares" SET NOT NULL;

ALTER TABLE "User"
  ADD COLUMN "phoneVerifiedAt" TIMESTAMP(3),
  ADD COLUMN "emailVerifiedAt" TIMESTAMP(3),
  ADD COLUMN "identityStatus" TEXT NOT NULL DEFAULT 'LEGACY',
  ADD COLUMN "cpfEncrypted" TEXT,
  ADD COLUMN "cpfHash" TEXT,
  ADD COLUMN "dataProcessingConsentAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "User_cpfHash_key" ON "User"("cpfHash");

ALTER TABLE "Organization"
  ADD COLUMN "legalName" TEXT,
  ADD COLUMN "cnpjEncrypted" TEXT,
  ADD COLUMN "cnpjHash" TEXT,
  ADD COLUMN "verificationStatus" TEXT NOT NULL DEFAULT 'PENDING';

CREATE UNIQUE INDEX "Organization_cnpjHash_key" ON "Organization"("cnpjHash");

CREATE TABLE "ProfessionalProfile" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "creciEncrypted" TEXT NOT NULL,
  "creciHash" TEXT NOT NULL,
  "region" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "verifiedAt" TIMESTAMP(3),
  "reviewedById" TEXT,
  "reviewNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProfessionalProfile_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProfessionalProfile_userId_key" ON "ProfessionalProfile"("userId");
CREATE UNIQUE INDEX "ProfessionalProfile_creciHash_key" ON "ProfessionalProfile"("creciHash");

CREATE TABLE "OrganizationMembership" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "invitedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OrganizationMembership_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "OrganizationMembership_organizationId_userId_key" ON "OrganizationMembership"("organizationId", "userId");
CREATE INDEX "OrganizationMembership_userId_status_idx" ON "OrganizationMembership"("userId", "status");
CREATE INDEX "OrganizationMembership_organizationId_status_idx" ON "OrganizationMembership"("organizationId", "status");

CREATE TABLE "VerificationChallenge" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "channel" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "destinationEncrypted" TEXT,
  "destinationHash" TEXT,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "consumedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VerificationChallenge_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "VerificationChallenge_userId_channel_expiresAt_idx" ON "VerificationChallenge"("userId", "channel", "expiresAt");

CREATE TABLE "OrganizationReview" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "reviewerId" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "note" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "OrganizationReview_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "OrganizationReview_organizationId_createdAt_idx" ON "OrganizationReview"("organizationId", "createdAt");

ALTER TABLE "ProfessionalProfile" ADD CONSTRAINT "ProfessionalProfile_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProfessionalProfile" ADD CONSTRAINT "ProfessionalProfile_reviewedById_fkey"
  FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OrganizationMembership" ADD CONSTRAINT "OrganizationMembership_organizationId_fkey"
  FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrganizationMembership" ADD CONSTRAINT "OrganizationMembership_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VerificationChallenge" ADD CONSTRAINT "VerificationChallenge_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrganizationReview" ADD CONSTRAINT "OrganizationReview_organizationId_fkey"
  FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrganizationReview" ADD CONSTRAINT "OrganizationReview_reviewerId_fkey"
  FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
