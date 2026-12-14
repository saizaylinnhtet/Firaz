import type { NextFunction, Request, Response } from "express";
import type { CurrencyService } from "@/modules/currency/services/currency.service.js";

export class CurrencyController {
  constructor(private readonly currencyService: CurrencyService) {}

  getCurrencies = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const currencies = await this.currencyService.getCurrencies();
      res.status(200).json({ currencies });
    } catch (error) {
      next(error);
    }
  };
}
