
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const currencies = [
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "MMK", name: "Myanmar Kyat", symbol: "K" },
  { code: "THB", name: "Thai Baht", symbol: "฿" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
];

async function main() {
  for (const currency of currencies) {
    await prisma.currency.upsert({
      where: { code: currency.code },
      update: {
        name: currency.name,
        symbol: currency.symbol,
      },
      create: currency,
    });
  }

  console.log("Currencies seeded successfully.");
}

main()
  .catch((error) => {
    console.error("Currency seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
