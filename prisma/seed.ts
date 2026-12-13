/**
 * Idempotent seed. Safe to run repeatedly: it only creates records that are missing and never
 * overwrites owner edits. It does NOT create any Facebook groups or pages.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const US_STATES: [string, string][] = [
  ["Alabama", "AL"], ["Alaska", "AK"], ["Arizona", "AZ"], ["Arkansas", "AR"], ["California", "CA"], ["Colorado", "CO"],
  ["Connecticut", "CT"], ["Delaware", "DE"], ["District of Columbia", "DC"], ["Florida", "FL"], ["Georgia", "GA"],
  ["Hawaii", "HI"], ["Idaho", "ID"], ["Illinois", "IL"], ["Indiana", "IN"], ["Iowa", "IA"], ["Kansas", "KS"],
  ["Kentucky", "KY"], ["Louisiana", "LA"], ["Maine", "ME"], ["Maryland", "MD"], ["Massachusetts", "MA"],
  ["Michigan", "MI"], ["Minnesota", "MN"], ["Mississippi", "MS"], ["Missouri", "MO"], ["Montana", "MT"],
  ["Nebraska", "NE"], ["Nevada", "NV"], ["New Hampshire", "NH"], ["New Jersey", "NJ"], ["New Mexico", "NM"],
  ["New York", "NY"], ["North Carolina", "NC"], ["North Dakota", "ND"], ["Ohio", "OH"], ["Oklahoma", "OK"],
  ["Oregon", "OR"], ["Pennsylvania", "PA"], ["Rhode Island", "RI"], ["South Carolina", "SC"], ["South Dakota", "SD"],
  ["Tennessee", "TN"], ["Texas", "TX"], ["Utah", "UT"], ["Vermont", "VT"], ["Virginia", "VA"], ["Washington", "WA"],
  ["West Virginia", "WV"], ["Wisconsin", "WI"], ["Wyoming", "WY"],
];

const CATEGORIES = [
  "Buy and sell", "Community", "Local events", "Business networking", "Classified advertisements",
  "Local services", "Food and restaurants", "Pets and animals",
];

const BRANDS = [
  "MK Enterprise", "Cherry Buzz", "Traverse Bay Business Network", "Up North Paws", "Traverse Taste",
  "Top3List", "Web Design Business Builder", "Test Base",
];

const ADS = ["Cheapest Restaurant Employee", "Hardest Working Employee", "Smartest Employee"];

async function setDefault(key: string, value: unknown) {
  const existing = await prisma.appSetting.findUnique({ where: { key } });
  if (!existing) await prisma.appSetting.create({ data: { key, value: value as never } });
}

async function main() {
  const us = await prisma.country.upsert({
    where: { code: "US" }, update: {}, create: { name: "United States", code: "US" },
  });
  for (const [name, abbreviation] of US_STATES) {
    await prisma.state.upsert({
      where: { countryId_name: { countryId: us.id, name } }, update: {}, create: { countryId: us.id, name, abbreviation },
    });
  }
  const mi = await prisma.state.findUniqueOrThrow({ where: { countryId_name: { countryId: us.id, name: "Michigan" } } });
  const crawford = await prisma.county.upsert({
    where: { stateId_name: { stateId: mi.id, name: "Crawford" } }, update: {}, create: { stateId: mi.id, name: "Crawford" },
  });
  const grayling = await prisma.city.upsert({
    where: { stateId_name: { stateId: mi.id, name: "Grayling" } }, update: {},
    create: { stateId: mi.id, name: "Grayling", countyId: crawford.id },
  });

  for (const name of CATEGORIES) await prisma.category.upsert({ where: { name }, update: {}, create: { name } });

  for (const name of BRANDS) await prisma.brand.upsert({ where: { name }, update: {}, create: { name } });
  const mk = await prisma.brand.findUniqueOrThrow({ where: { name: "MK Enterprise" } });

  for (const name of ADS) {
    const exists = await prisma.serviceAd.findFirst({ where: { name } });
    if (!exists) await prisma.serviceAd.create({ data: { name, headline: name, price: 99 } });
  }

  const tplTitle = "Example: Local business visibility";
  if (!(await prisma.post.findFirst({ where: { title: tplTitle } }))) {
    await prisma.post.create({
      data: {
        title: tplTitle,
        isTemplate: true,
        isDraft: false,
        body: "Hey {{city}} business owners!\n\nLooking for an affordable way to increase your local visibility?\n\nVisit {{website}} to learn more.",
      },
    });
  }

  await setDefault("ownerName", "Kelly Donner");
  await setDefault("companyName", "MK Enterprise");
  await setDefault("defaultCountryId", us.id);
  await setDefault("defaultStateId", mi.id);
  await setDefault("defaultCityId", grayling.id);
  await setDefault("timeZone", "America/Detroit");
  await setDefault("defaultBrandId", mk.id);

  // Owner account: created only when none exists. No registration route exists in the app.
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    const username = (process.env.OWNER_USERNAME ?? "kelly").trim().toLowerCase();
    const password = process.env.OWNER_PASSWORD;
    if (!password) {
      console.warn("No owner account yet. Set OWNER_PASSWORD and run the seed again, or run `npm run set-password`.");
    } else {
      await prisma.user.create({ data: { username, passwordHash: await bcrypt.hash(password, 12) } });
      console.log(`Owner account "${username}" created. Remove OWNER_PASSWORD from your environment now.`);
    }
  }
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
