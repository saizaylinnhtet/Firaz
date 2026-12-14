import type { Prisma } from "@/generated/prisma/client.js";
import prisma from "@/infrastructure/database/prisma.js";
import type {
  CategoryType,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/modules/category/validators/category.schema.js";

const categorySelect = {
  id: true,
  name: true,
  type: true,
  icon: true,
  color: true,
} as const;

export class CategoryRepository {
  async createCategory(userId: number, data: CreateCategoryInput, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.category.create({
      data: {
        userId,
        name: data.name,
        type: data.type,
        ...(data.icon !== undefined && { icon: data.icon }),
        ...(data.color !== undefined && { color: data.color }),
      },
      select: categorySelect,
    });
  }

  async findAllByUserId(userId: number, type?: CategoryType, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.category.findMany({
      where: {
        userId,
        ...(type !== undefined && { type }),
      },
      select: categorySelect,
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async findById(
    userId: number,
    categoryId: number,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? prisma;
    return db.category.findFirst({
      where: {
        id: categoryId,
        userId,
      },
      select: categorySelect,
    });
  }

  async countTransactions(
    userId: number,
    categoryId: number,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? prisma;
    return db.transaction.count({
      where: { categoryId, userId },
    });
  }

  async updateCategory(
    userId: number,
    categoryId: number,
    data: UpdateCategoryInput,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? prisma;
    const result = await db.category.updateMany({
      where: {
        id: categoryId,
        userId,
      },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.type !== undefined && { type: data.type }),
        ...(data.icon !== undefined && { icon: data.icon }),
        ...(data.color !== undefined && { color: data.color }),
      },
    });

    if (result.count === 0) {
      return null;
    }

    return this.findById(userId, categoryId, tx);
  }

  async deleteCategory(userId: number, categoryId: number, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    const result = await db.category.deleteMany({
      where: {
        id: categoryId,
        userId,
      },
    });

    return result.count > 0;
  }
}
