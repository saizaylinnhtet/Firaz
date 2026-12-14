import prisma from "@/infrastructure/database/prisma.js";
import type { CategoryRepository } from "@/modules/category/repositories/category.repository.js";
import type {
  CategoryType,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/modules/category/validators/category.schema.js";
import { ConflictError } from "@/shared/errors/conflict.error.js";
import { NotFoundError } from "@/shared/errors/notfound.error.js";

export class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async createCategory(userId: number, data: CreateCategoryInput) {
    return this.categoryRepository.createCategory(userId, data);
  }

  async getCategories(userId: number, type?: CategoryType) {
    return this.categoryRepository.findAllByUserId(userId, type);
  }

  async getCategoryById(userId: number, categoryId: number) {
    const category = await this.categoryRepository.findById(userId, categoryId);

    if (!category) {
      throw new NotFoundError("Category not found");
    }

    return category;
  }

  async updateCategory(
    userId: number,
    categoryId: number,
    data: UpdateCategoryInput,
  ) {
    return prisma.$transaction(async (tx) => {
      const category = await this.categoryRepository.findById(
        userId,
        categoryId,
        tx,
      );

      if (!category) {
        throw new NotFoundError("Category not found");
      }

      if (data.type !== undefined && data.type !== category.type) {
        const transactionCount =
          await this.categoryRepository.countTransactions(
            userId,
            categoryId,
            tx,
          );

        if (transactionCount > 0) {
          throw new ConflictError(
            "Category type cannot be changed while transactions are associated with it",
          );
        }
      }

      const updatedCategory = await this.categoryRepository.updateCategory(
        userId,
        categoryId,
        data,
        tx,
      );

      if (!updatedCategory) {
        throw new NotFoundError("Category not found");
      }

      return updatedCategory;
    });
  }

  async deleteCategory(userId: number, categoryId: number) {
    const deleted = await this.categoryRepository.deleteCategory(
      userId,
      categoryId,
    );

    if (!deleted) {
      throw new NotFoundError("Category not found");
    }

    return { message: "Category deleted successfully" };
  }
}
