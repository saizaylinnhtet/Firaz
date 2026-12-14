import { Router, type RequestHandler } from "express";
import { CurrencyController } from "@/modules/currency/controllers/currency.controller.js";
import type { CurrencyService } from "@/modules/currency/services/currency.service.js";

export class CurrencyRoutes {
  public readonly router: Router;
  private readonly currencyController: CurrencyController;

  constructor(
    currencyService: CurrencyService,
    authMiddleware: RequestHandler,
  ) {
    this.router = Router();
    this.currencyController = new CurrencyController(currencyService);
    this.setupRoutes(authMiddleware);
  }

  private setupRoutes(authMiddleware: RequestHandler): void {
    this.router.use(authMiddleware);
    this.router.get("/", this.currencyController.getCurrencies);
  }
}
