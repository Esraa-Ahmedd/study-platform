-- CreateTable
CREATE TABLE "QuizScore" (
    "id" SERIAL NOT NULL,
    "student_id" INTEGER NOT NULL,
    "subject_id" INTEGER NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "max_score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuizScore_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "QuizScore_student_id_idx" ON "QuizScore"("student_id");

-- CreateIndex
CREATE INDEX "QuizScore_subject_id_idx" ON "QuizScore"("subject_id");

-- AddForeignKey
ALTER TABLE "QuizScore" ADD CONSTRAINT "QuizScore_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizScore" ADD CONSTRAINT "QuizScore_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "Subject"("card_id") ON DELETE CASCADE ON UPDATE CASCADE;
