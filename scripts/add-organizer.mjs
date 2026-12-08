#!/usr/bin/env node
// Create (or reset the password of) organizer accounts.
// The password is typed at a hidden prompt — it is never stored in code or shell history.
//
//   DATABASE_URL="postgres://..." node scripts/add-organizer.mjs alice@example.com bob@example.com
//
import readline from "node:readline";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const emails = process.argv.slice(2).map((e) => e.trim().toLowerCase()).filter(Boolean);
if (emails.length === 0 || emails.some((e) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))) {
  console.error("usage: node scripts/add-organizer.mjs <email> [email...]");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set — point it at the database you want to change.");
  process.exit(1);
}

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let muted = false;
    rl._writeToOutput = (s) => {
      if (!muted) rl.output.write(s);
    };
    rl.question(question, (answer) => {
      rl.output.write("\n");
      rl.close();
      resolve(answer);
    });
    muted = true;
  });
}

const password = await askHidden("Password for these accounts: ");
const again = await askHidden("Type it again: ");
if (password !== again) {
  console.error("Passwords don't match. Nothing changed.");
  process.exit(1);
}
if (password.length < 8) {
  console.error("Use at least 8 characters. Nothing changed.");
  process.exit(1);
}

const prisma = new PrismaClient();
const passwordHash = await bcrypt.hash(password, 12);
const host = new URL(process.env.DATABASE_URL).host;
console.log(`\nDatabase: ${host}`);

for (const email of emails) {
  const name = email.split("@")[0].replace(/^./, (c) => c.toUpperCase());
  const existing = await prisma.organizer.findUnique({ where: { email } });
  await prisma.organizer.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash, name, role: "organizer" },
  });
  console.log(`  ${existing ? "updated" : "created"}  ${email}`);
}

await prisma.$disconnect();
console.log("Done. They can sign in at /organizer/login.");
