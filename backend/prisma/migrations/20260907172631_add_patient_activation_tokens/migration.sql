-- CreateTable
CREATE TABLE "PatientActivationToken" (
    "id" SERIAL NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PatientActivationToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PatientActivationToken_tokenHash_key" ON "PatientActivationToken"("tokenHash");

-- CreateIndex
CREATE INDEX "PatientActivationToken_userId_idx" ON "PatientActivationToken"("userId");

-- AddForeignKey
ALTER TABLE "PatientActivationToken" ADD CONSTRAINT "PatientActivationToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
