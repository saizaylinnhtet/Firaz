import { Router, type RequestHandler } from "express";
import { z } from "zod";

import { AccountController } from "@/modules/account/controllers/account.controller.js";
import type { AccountService } from "@/modules/account/services/account.service.js";
import {
  createAccountSchema,
  updateAccountSchema,
  accountIdSchema,
} from "@/modules/account/validators/account.schema.js";

export class AccountRoutes {
  public readonly router: Router;
  private readonly accountController: AccountController;
  private readonly authMiddleware: RequestHandler;
  private readonly csrfMiddleware: RequestHandler;

  constructor(
    accountService: AccountService,
    authMiddleware: RequestHandler,
    csrfMiddleware: RequestHandler,
  ) {
    this.router = Router();
    this.accountController = new AccountController(accountService);
    this.authMiddleware = authMiddleware;
    this.csrfMiddleware = csrfMiddleware;

    this.setupRoutes();
  }

  private validateBody(schema: z.ZodType): RequestHandler {
    return (req, res, next) => {
      try {
        req.body = schema.parse(req.body);
        next();
      } catch (error) {
        next(error);
      }
    };
  }

  private validateAccountId: RequestHandler = (req, res, next) => {
    try {
      accountIdSchema.parse(req.params);
      next();
    } catch (error) {
      next(error);
    }
  };

  private setupRoutes(): void {
    this.router.use(this.authMiddleware);

    this.router.post(
      "/",
      //   this.csrfMiddleware,
      this.validateBody(createAccountSchema),
      this.accountController.createAccount,
    );

    this.router.get("/", this.accountController.getAccounts);

    this.router.get(
      "/:id",
      this.validateAccountId,
      this.accountController.getAccountById,
    );

    this.router.patch(
      "/:id",
      //   this.csrfMiddleware,
      this.validateAccountId,
      this.validateBody(updateAccountSchema),
      this.accountController.updateAccount,
    );

    this.router.patch(
      "/:id/archive",
      //   this.csrfMiddleware,
      this.validateAccountId,
      this.accountController.archiveAccount,
    );

    this.router.patch(
      "/:id/unarchive",
      //   this.csrfMiddleware,
      this.validateAccountId,
      this.accountController.unarchiveAccount,
    );
  }
}
