import { prisma } from "./db/prisma";
import { UserRole } from "./generated/prisma/enums";

export const tokenHash = (token: string) => new Bun.CryptoHasher("sha256").update(token).digest("hex");

export const bearerToken = (authorization?: string | null) => {
  if (!authorization?.startsWith("Bearer ")) return null;
  return authorization.slice(7).trim() || null;
};

export const authenticatedUser = async (authorization?: string | null) => {
  const token = bearerToken(authorization);
  if (!token) return null;
  const session = await prisma.session.findUnique({ where: { tokenHash: tokenHash(token) }, include: { user: true } });
  if (!session || session.expiresAt <= new Date() || !session.user.isActive) return null;
  await prisma.session.update({ where: { id: session.id }, data: { lastUsedAt: new Date() } });
  return session.user;
};

export const isAdmin = (role: UserRole) => role === UserRole.ADMIN || role === UserRole.STAFF;
