import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { CategoryController } from "@/modules/category/controllers/category.controller.js";
import type { CategoryService } from "@/modules/category/services/category.service.js";
import {
  categoryIdSchema,
  categoryListQuerySchema,
  createCategorySchema,
  updateCategorySchema,
} from "@/modules/category/validators/category.schema.js";

export class CategoryRoutes {
  public readonly router: Router;
  private readonly categoryController: CategoryController;

  constructor(
    categoryService: CategoryService,
    authMiddleware: RequestHandler,
  ) {
    this.router = Router();
    this.categoryController = new CategoryController(categoryService);
    this.setupRoutes(authMiddleware);
  }

  private validateBody(schema: z.ZodType): RequestHandler {
    return (req, _res, next) => {
      try {
        req.body = schema.parse(req.body);
        next();
      } catch (error) {
        next(error);
      }
    };
  }

  private validateCategoryId: RequestHandler = (req, _res, next) => {
    try {
      categoryIdSchema.parse(req.params);
      next();
    } catch (error) {
      next(error);
    }
  };

  private validateCategoryQuery: RequestHandler = (req, res, next) => {
    try {
      const query = categoryListQuerySchema.parse(req.query);
      res.locals.categoryType = query.type;
      next();
    } catch (error) {
      next(error);
    }
  };

  private setupRoutes(authMiddleware: RequestHandler): void {
    this.router.use(authMiddleware);

    this.router.post(
      "/",
      this.validateBody(createCategorySchema),
      this.categoryController.createCategory,
    );

    this.router.get(
      "/",
      this.validateCategoryQuery,
      this.categoryController.getCategories,
    );

    this.router.get(
      "/:id",
      this.validateCategoryId,
      this.categoryController.getCategoryById,
    );

    this.router.patch(
      "/:id",
      this.validateCategoryId,
      this.validateBody(updateCategorySchema),
      this.categoryController.updateCategory,
    );

    this.router.delete(
      "/:id",
      this.validateCategoryId,
      this.categoryController.deleteCategory,
    );
  }
}
