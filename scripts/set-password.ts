/**
 * Create the owner account or reset its password.
 *   npm run set-password -- <username>
 * The password is read from the terminal (hidden) or from the NEW_PASSWORD environment variable.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import readline from "readline";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

function ask(q: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    out._writeToOutput = (s: string) => out.output.write(s.includes(q) ? s : "*");
    rl.question(q, (a) => { rl.close(); process.stdout.write("\n"); resolve(a); });
  });
}

async function main() {
  const username = (process.argv[2] ?? process.env.OWNER_USERNAME ?? "kelly").trim().toLowerCase();
  const pw = process.env.NEW_PASSWORD ?? (await ask(`New password for ${username}: `));
  if (pw.length < 12 || !/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) {
    throw new Error("Password must be 12+ characters with upper-case, lower-case and a number.");
  }
  const others = await prisma.user.count({ where: { NOT: { username } } });
  if (others > 0) throw new Error("A different owner account already exists. City Reach supports one owner.");
  const passwordHash = await bcrypt.hash(pw, 12);
  await prisma.user.upsert({ where: { username }, update: { passwordHash }, create: { username, passwordHash } });
  await prisma.session.deleteMany({}); // sign out everywhere
  console.log(`Password set for "${username}". All sessions were signed out.`);
}

main().catch((e) => { console.error(e.message ?? e); process.exit(1); }).finally(() => prisma.$disconnect());
