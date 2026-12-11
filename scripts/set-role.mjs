#!/usr/bin/env node
// Make an existing organizer an admin (or back to a normal organizer).
// Admins can move the "we are here" club progress bookmark on /guide.
//
//   DATABASE_URL="postgres://..." node scripts/set-role.mjs alice@example.com admin
//   DATABASE_URL="postgres://..." node scripts/set-role.mjs alice@example.com organizer
//
import { PrismaClient } from "@prisma/client";

const [rawEmail, role] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();
if (!email || !["admin", "organizer"].includes(role)) {
  console.error("usage: node scripts/set-role.mjs <email> <admin|organizer>");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set — point it at the database you want to change.");
  process.exit(1);
}

const prisma = new PrismaClient();
console.log(`Database: ${new URL(process.env.DATABASE_URL).host}`);

const existing = await prisma.organizer.findUnique({ where: { email } });
if (!existing) {
  console.error(`No organizer with email ${email}. Create it first with scripts/add-organizer.mjs.`);
  await prisma.$disconnect();
  process.exit(1);
}

await prisma.organizer.update({ where: { email }, data: { role } });
await prisma.$disconnect();
console.log(`${email}: ${existing.role} → ${role}`);
