-- AlterTable
ALTER TABLE "Customer" ADD COLUMN "annualRevenue" REAL;
ALTER TABLE "Customer" ADD COLUMN "authorizedPersonId" TEXT;
ALTER TABLE "Customer" ADD COLUMN "authorizedPersonPassword" TEXT;
ALTER TABLE "Customer" ADD COLUMN "chamber" TEXT;
ALTER TABLE "Customer" ADD COLUMN "employeeCount" INTEGER;
ALTER TABLE "Customer" ADD COLUMN "foundationDate" DATETIME;
ALTER TABLE "Customer" ADD COLUMN "naceCode" TEXT;
ALTER TABLE "Customer" ADD COLUMN "notes" TEXT;
ALTER TABLE "Customer" ADD COLUMN "pastSupports" TEXT;
ALTER TABLE "Customer" ADD COLUMN "taxId" TEXT;
ALTER TABLE "Customer" ADD COLUMN "taxOffice" TEXT;

-- CreateTable
CREATE TABLE "ProjectTemplate" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "TemplateStep" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "templateId" INTEGER NOT NULL,
    CONSTRAINT "TemplateStep_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "ProjectTemplate" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProjectStep" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "order" INTEGER NOT NULL,
    "completedAt" DATETIME,
    "projectId" INTEGER NOT NULL,
    CONSTRAINT "ProjectStep_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
