import prisma from "@/infrastructure/database/prisma.js";
import type { Prisma } from "@/generated/prisma/client.js";

export class CurrencyRepository {
  async findAll(tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.currency.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        symbol: true,
      },
      orderBy: {
        code: "asc",
      },
    });
  }
}
