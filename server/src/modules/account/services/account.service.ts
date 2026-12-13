import { ConflictError } from "@/shared/errors/conflict.error.js";
import { NotFoundError } from "@/shared/errors/notfound.error.js";
import type { AccountRepository } from "@/modules/account/repositories/account.repository.js";
import type {
  CreateAccountInput,
  UpdateAccountInput,
} from "@/modules/account/validators/account.schema.js";

export class AccountService {
  constructor(private readonly accountRepository: AccountRepository) {}

  async createAccount(userId: number, data: CreateAccountInput) {
    const currencyExists = await this.accountRepository.currencyExists(
      data.currencyId,
    );

    if (!currencyExists) {
      throw new NotFoundError("Currency not found");
    }

    const nameExists = await this.accountRepository.nameExists(
      userId,
      data.name,
    );

    if (nameExists) {
      throw new ConflictError("Account name already exists");
    }

    return this.accountRepository.createAccount(userId, data);
  }

  async getAccounts(userId: number) {
    return this.accountRepository.findAllByUserId(userId);
  }

  async getAccountById(userId: number, accountId: number) {
    const account = await this.accountRepository.findById(userId, accountId);

    if (!account) {
      throw new NotFoundError("Account not found");
    }

    return account;
  }

  async updateAccount(
    userId: number,
    accountId: number,
    data: UpdateAccountInput,
  ) {
    const account = await this.accountRepository.findById(userId, accountId);

    if (!account) {
      throw new NotFoundError("Account not found");
    }

    if (data.currencyId !== undefined) {
      const currencyExists = await this.accountRepository.currencyExists(
        data.currencyId,
      );

      if (!currencyExists) {
        throw new NotFoundError("Currency not found");
      }
    }

    if (data.name !== undefined && data.name !== account.name) {
      const nameExists = await this.accountRepository.nameExists(
        userId,
        data.name,
        accountId,
      );

      if (nameExists) {
        throw new ConflictError("Account name already exists");
      }
    }

    return this.accountRepository.updateAccount(userId, accountId, data);
  }

  async archiveAccount(userId: number, accountId: number) {
    const archived = await this.accountRepository.archiveAccount(
      userId,
      accountId,
    );

    if (!archived) {
      throw new NotFoundError("Account not found");
    }

    return { message: "Account archived successfully" };
  }
  
  async unarchiveAccount(userId: number, accountId: number) {
    const unarchived = await this.accountRepository.unarchiveAccount(
      userId,
      accountId,
    );
  
    if (!unarchived) {
      throw new NotFoundError("Archived account not found");
    }
  
    return this.accountRepository.findById(userId, accountId);
  }
}
