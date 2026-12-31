ALTER TABLE "MockTest" ADD COLUMN "submittedAt" TIMESTAMP(3);
-- Old attempts may already have exposed their answer keys. Freeze them.
UPDATE "MockTest" SET "submittedAt" = "createdAt";
