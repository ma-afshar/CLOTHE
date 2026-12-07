import { Elysia, t } from "elysia";
import { authenticatedUser, bearerToken, tokenHash } from "../auth";
import { prisma } from "../db/prisma";
import { UserRole } from "../generated/prisma/enums";

const publicUser = (user: { id: string; email: string; firstName: string; lastName: string; firstNameFa?: string | null; lastNameFa?: string | null; role: string; avatarUrl: string | null }) => ({ id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, firstNameFa: user.firstNameFa ?? null, lastNameFa: user.lastNameFa ?? null, role: user.role, avatarUrl: user.avatarUrl });

export const authRoutes = new Elysia({ prefix: "/api/auth" })
  .post("/register", async ({ body, set }) => {
    const email = body.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email_role: { email, role: UserRole.CUSTOMER } } });
    if (existing) {
      set.status = 409;
      return { error: "An account with this email already exists." };
    }
    const passwordHash = await Bun.password.hash(body.password);
    const user = await prisma.user.create({
      data: { email, passwordHash, firstName: body.firstName.trim(), lastName: body.lastName.trim(), phone: body.phone?.trim() || null },
    });
    const token = `${crypto.randomUUID()}${crypto.randomUUID()}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await prisma.session.create({ data: { userId: user.id, tokenHash: tokenHash(token), expiresAt } });
    set.status = 201;
    return { token, expiresAt, user: publicUser(user) };
}, { body: t.Object({ firstName: t.String({ minLength: 2, maxLength: 60 }), lastName: t.String({ minLength: 1, maxLength: 60, pattern: "\\S" }), email: t.String({ format: "email" }), phone: t.Optional(t.String({ maxLength: 30 })), password: t.String() }) })
  .post("/login", async ({ body, set }) => {
    const email = body.email.toLowerCase().trim();
    const user = body.accountType === "CUSTOMER"
      ? await prisma.user.findUnique({ where: { email_role: { email, role: UserRole.CUSTOMER } } })
      : await prisma.user.findFirst({ where: { email, role: { in: [UserRole.ADMIN, UserRole.STAFF] } } });
    if (!user?.passwordHash || !user.isActive || !await Bun.password.verify(body.password, user.passwordHash)) {
      set.status = 401;
      return { error: "Invalid email or password." };
    }
    const allowedRole = body.accountType === "CUSTOMER"
      ? user.role === UserRole.CUSTOMER
      : user.role === UserRole.ADMIN || user.role === UserRole.STAFF;
    if (!allowedRole) {
      set.status = 403;
      return { error: body.accountType === "CUSTOMER" ? "Please use a customer account to sign in to the store." : "Administrator access required." };
    }
    const token = `${crypto.randomUUID()}${crypto.randomUUID()}`;
    const expiresAt = new Date(Date.now() + (body.remember ? 30 : 1) * 24 * 60 * 60 * 1000);
    await prisma.$transaction([
      prisma.session.deleteMany({ where: { userId: user.id, expiresAt: { lt: new Date() } } }),
      prisma.session.create({ data: { userId: user.id, tokenHash: tokenHash(token), expiresAt } }),
      prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }),
    ]);
    return { token, expiresAt, user: publicUser(user) };
  }, { body: t.Object({ email: t.String({ format: "email" }), password: t.String(), remember: t.Optional(t.Boolean()), accountType: t.Union([t.Literal("CUSTOMER"), t.Literal("ADMIN")]) }) })
  .get("/me", async ({ headers, set }) => {
    const user = await authenticatedUser(headers.authorization);
    if (!user) { set.status = 401; return { error: "Authentication required." }; }
    return { user: publicUser(user) };
  })
  .post("/logout", async ({ headers, set }) => {
    const token = bearerToken(headers.authorization);
    if (!token) { set.status = 204; return; }
    await prisma.session.deleteMany({ where: { tokenHash: tokenHash(token) } });
    set.status = 204;
  });
