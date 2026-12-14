import type { NextFunction, Request, Response } from "express";
import type { CategoryService } from "@/modules/category/services/category.service.js";
import type { CategoryType } from "@/modules/category/validators/category.schema.js";

export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  createCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = await this.categoryService.createCategory(
        req.user!.userId,
        req.body,
      );

      res.status(201).json({
        message: "Category created successfully",
        category,
      });
    } catch (error) {
      next(error);
    }
  };

  getCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const type = res.locals.categoryType as CategoryType | undefined;
      const categories = await this.categoryService.getCategories(
        req.user!.userId,
        type,
      );

      res.status(200).json({ categories });
    } catch (error) {
      next(error);
    }
  };

  getCategoryById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = await this.categoryService.getCategoryById(
        req.user!.userId,
        Number(req.params.id),
      );

      res.status(200).json({ category });
    } catch (error) {
      next(error);
    }
  };

  updateCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = await this.categoryService.updateCategory(
        req.user!.userId,
        Number(req.params.id),
        req.body,
      );

      res.status(200).json({
        message: "Category updated successfully",
        category,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.categoryService.deleteCategory(
        req.user!.userId,
        Number(req.params.id),
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
