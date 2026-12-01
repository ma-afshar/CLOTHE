DROP INDEX IF EXISTS "User_email_key";

ALTER TABLE "User"
ADD CONSTRAINT "User_email_role_key" UNIQUE ("email", "role");

INSERT INTO "User" (
  "id", "email", "passwordHash", "firstName", "lastName", "phone", "avatarUrl",
  "role", "isActive", "lastLoginAt", "createdAt", "updatedAt"
)
SELECT
  admin."id" || '-customer', admin."email", admin."passwordHash", admin."firstName", admin."lastName",
  admin."phone", admin."avatarUrl", 'CUSTOMER'::"UserRole", admin."isActive", NULL, NOW(), NOW()
FROM "User" admin
WHERE admin."role" IN ('ADMIN', 'STAFF')
  AND EXISTS (SELECT 1 FROM "Order" orders WHERE orders."userId" = admin."id")
  AND NOT EXISTS (
    SELECT 1 FROM "User" customer
    WHERE customer."email" = admin."email" AND customer."role" = 'CUSTOMER'
  );

UPDATE "Order" orders
SET "userId" = customer."id"
FROM "User" administrator, "User" customer
WHERE orders."userId" = administrator."id"
  AND administrator."role" IN ('ADMIN', 'STAFF')
  AND customer."role" = 'CUSTOMER'
  AND customer."email" = administrator."email";
