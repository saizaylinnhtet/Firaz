import type { Prisma } from "@/generated/prisma/client.js";
import prisma from "@/infrastructure/database/prisma.js";
import type {
  CreateAccountInput,
  UpdateAccountInput,
} from "@/modules/account/validators/account.schema.js";

export class AccountRepository {
  async createAccount(
    userId: number,
    data: CreateAccountInput,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? prisma;

    return db.account.create({
      data: {
        userId,
        name: data.name,
        type: data.type,
        currencyId: data.currencyId,
        openingBalance: data.openingBalance,
        ...(data.note !== undefined && { note: data.note }),
      },
      include: {
        currency: true,
      },
    });
  }

  async findAllByUserId(userId: number, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.account.findMany({
      where: {
        userId,
        isArchived: false,
      },
      include: {
        currency: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async findById(userId: number, accountId: number, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.account.findFirst({
      where: {
        id: accountId,
        userId,
        isArchived: false,
      },
      include: {
        currency: true,
      },
    });
  }

  async updateAccount(
    userId: number,
    accountId: number,
    data: UpdateAccountInput,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? prisma;
    const result = await db.account.updateMany({  
      where: {
        id: accountId,
        userId,
        isArchived: false,
      },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.type !== undefined && { type: data.type }),
        ...(data.currencyId !== undefined && {
          currencyId: data.currencyId,
        }),
        ...(data.openingBalance !== undefined && {
          openingBalance: data.openingBalance,
        }),
        ...(data.note !== undefined && { note: data.note }),
      },
    });

    if (result.count === 0) {
      return null;
    }

    return this.findById(userId, accountId);
  }

  async archiveAccount(userId: number, accountId: number, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    const result = await db.account.updateMany({
      where: {
        id: accountId,
        userId,
        isArchived: false,
      },
      data: {
        isArchived: true,
      },
    });

    return result.count > 0;
  }

  async unarchiveAccount(userId: number, accountId: number, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    const result = await db.account.updateMany({
      where: {
        id: accountId,
        userId,
        isArchived: true,
      },
      data: {
        isArchived: false,
      },
    });
  
    return result.count > 0;
  }

  async currencyExists(currencyId: number, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    const count = await db.currency.count({
      where: { id: currencyId },
    });
  
    return count > 0;
  }

  async nameExists(
    userId: number,
    name: string,
    excludeId?: number,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? prisma;
    const count = await db.account.count({
      where: {
        userId,
        name,
        ...(excludeId !== undefined && {
          id: { not: excludeId },
        }),
      },
    });
  
    return count > 0;
  }
}
