import type { Request, Response, NextFunction } from "express";
import type { AccountService } from "@/modules/account/services/account.service.js";

export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  createAccount = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;

      const account = await this.accountService.createAccount(userId, req.body);

      res.status(201).json({
        message: "Account created successfully",
        account,
      });
    } catch (error) {
      next(error);
    }
  };

  getAccounts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;

      const accounts = await this.accountService.getAccounts(userId);

      res.status(200).json({ accounts });
    } catch (error) {
      next(error);
    }
  };

  getAccountById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const accountId = Number(req.params.id);

      const account = await this.accountService.getAccountById(
        userId,
        accountId,
      );

      res.status(200).json({ account });
    } catch (error) {
      next(error);
    }
  };

  updateAccount = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const accountId = Number(req.params.id);

      const account = await this.accountService.updateAccount(
        userId,
        accountId,
        req.body,
      );

      res.status(200).json({
        message: "Account updated successfully",
        account,
      });
    } catch (error) {
      next(error);
    }
  };

  archiveAccount = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const accountId = Number(req.params.id);

      const result = await this.accountService.archiveAccount(
        userId,
        accountId,
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  unarchiveAccount = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user!.userId;
      const accountId = Number(req.params.id);

      const account = await this.accountService.unarchiveAccount(
        userId,
        accountId,
      );

      res.status(200).json({
        message: "Account restored successfully",
        account,
      });
    } catch (error) {
      next(error);
    }
  };
}
