import type { CurrencyRepository } from "@/modules/currency/repositories/currency.repository.js";

export class CurrencyService {
  constructor(private readonly currencyRepository: CurrencyRepository) {}

  async getCurrencies() {
    return this.currencyRepository.findAll();
  }
}
