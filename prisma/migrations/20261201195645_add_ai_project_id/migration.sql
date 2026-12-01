/*
  Warnings:

  - A unique constraint covering the columns `[ai_project_id]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "ai_project_id" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "User_ai_project_id_key" ON "User"("ai_project_id");
