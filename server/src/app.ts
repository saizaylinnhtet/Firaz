import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser"

// system imports
import { HealthRoutes } from "@/system/health/routes/health.routes.js";

// auth imports
import { AuthRoutes } from "@/modules/auth/routes/auth.routes.js";
import { AuthRepository } from "@/modules/auth/repositories/auth.repository.js";
import { AuthService } from "@/modules/auth/services/auth.service.js";
import { OtpRepository } from "@/modules/auth/repositories/otp.repository.js";
import { RefreshTokenService } from "@/modules/auth/services/refresh-token.service.js";

//user imports
import { UserRoutes } from "@/modules/user/routes/user.routes.js";
import { UserRepository } from "@/modules/user/repositories/user.repository.js";

// account imports
import { AccountRoutes } from "@/modules/account/routes/account.routes.js";
import { AccountRepository } from "@/modules/account/repositories/account.repository.js";
import { AccountService } from "@/modules/account/services/account.service.js";

// currency imports
import { CurrencyRoutes } from "@/modules/currency/routes/currency.routes.js";
import { CurrencyRepository } from "@/modules/currency/repositories/currency.repository.js";
import { CurrencyService } from "@/modules/currency/services/currency.service.js";

// category imports
import { CategoryRoutes } from "@/modules/category/routes/category.routes.js";
import { CategoryRepository } from "@/modules/category/repositories/category.repository.js";
import { CategoryService } from "@/modules/category/services/category.service.js";

// shared imports
import {
  errorMiddleware,
  jwtErrorMiddleware,
  zodErrorMiddleware,
} from "@/shared/middlewares/error.middleware.js";
import { JwtService } from "@/shared/services/jwt.service.js";
import type { CorsOptions } from "@/shared/types/corsoptions.types.js";
import { ResendService } from "@/shared/services/resend.service.js";
import { CsrfService } from "@/shared/services/csrf.service.js";

// middlewares
import { createAuthMiddleware } from "@/shared/middlewares/auth.middleware.js";
import type { Middlewares } from "@/shared/types/middlewares.types.js";
import { createCsrfMiddleware } from "@/shared/middlewares/csrf.middleware.js";

export class App {
  public readonly app: Express;
  private readonly middlewares: Middlewares
  private static readonly API_VERSION = "/api/v1";
  // repositories
  private authRepository!: AuthRepository;
  private userRepository!: UserRepository;
  private otpRepository!: OtpRepository;
  private accountRepository!: AccountRepository;
  private currencyRepository!: CurrencyRepository;
  private categoryRepository!: CategoryRepository;
  // services
  private authService!: AuthService;
  private jwtService!: JwtService;
  private resendService!: ResendService;
  private refreshTokenService!: RefreshTokenService;
  private csrfService!: CsrfService;
  private accountService!: AccountService;
  private currencyService!: CurrencyService;
  private categoryService!: CategoryService;
  // routes
  private healthRoutes!: HealthRoutes;
  private authRoutes!: AuthRoutes;
  private userRoutes!: UserRoutes;
  private accountRoutes!: AccountRoutes;
  private currencyRoutes!: CurrencyRoutes;
  private categoryRoutes!: CategoryRoutes;

  constructor() {
    this.app = express();
    this.initializeRepositories();
    this.initializeServices();
    this.middlewares = this.createMiddlewares()
    this.setupGlobalMiddlewares();
    this.initializeRoutes();
    this.setupRoutes();
    this.setupErrorMiddleware();
  }

  private corsOptions(): CorsOptions {
    return {
      origin: "http://localhost:5173",
      credentials: true,
    }
  }

  private createMiddlewares() {
    const authMiddleware = createAuthMiddleware(this.jwtService, this.authRepository)
    const csrfMiddleware = createCsrfMiddleware(this.csrfService)
    return {
      authMiddleware,
      csrfMiddleware
    }
  }

  private setupGlobalMiddlewares(): void {
    this.app.use(cors(this.corsOptions()))
    this.app.use(express.json());
    this.app.use(cookieParser())
  }

  private initializeRepositories(): void {
    this.authRepository = new AuthRepository()
    this.userRepository = new UserRepository()
    this.otpRepository = new OtpRepository()
    this.accountRepository = new AccountRepository()
    this.currencyRepository = new CurrencyRepository();
    this.categoryRepository = new CategoryRepository();
  }

  private initializeServices(): void {
    this.jwtService = new JwtService()
    this.resendService = new ResendService()
    this.refreshTokenService = new RefreshTokenService()
    this.csrfService = new CsrfService()
    this.authService = new AuthService(
      this.jwtService,
      this.refreshTokenService,
      this.csrfService,
      this.resendService, 
      this.authRepository,
      this.userRepository,
      this.otpRepository
    )
    this.accountService = new AccountService(this.accountRepository);
    this.currencyService = new CurrencyService(this.currencyRepository);
    this.categoryService = new CategoryService(this.categoryRepository);
  }

  private initializeRoutes() : void {
    this.healthRoutes = new HealthRoutes();
    this.userRoutes = new UserRoutes();
    this.authRoutes = new AuthRoutes(this.authService, this.middlewares.authMiddleware, this.middlewares.csrfMiddleware);
    this.accountRoutes = new AccountRoutes(this.accountService, this.middlewares.authMiddleware, this.middlewares.csrfMiddleware);
    this.currencyRoutes = new CurrencyRoutes(this.currencyService, this.middlewares.authMiddleware);
    this.categoryRoutes = new CategoryRoutes(this.categoryService, this.middlewares.authMiddleware);
  }

  private setupRoutes(): void {
    this.app.use(`${App.API_VERSION}/health`, this.healthRoutes.router);
    this.app.use(`${App.API_VERSION}/auth`, this.authRoutes.router);
    this.app.use(`${App.API_VERSION}/users`, this.userRoutes.router);
    this.app.use(`${App.API_VERSION}/accounts`, this.accountRoutes.router);
    this.app.use(`${App.API_VERSION}/currencies`, this.currencyRoutes.router);
    this.app.use(`${App.API_VERSION}/categories`, this.categoryRoutes.router);
  }

  private setupErrorMiddleware(): void {
    this.app.use(zodErrorMiddleware);
    this.app.use(jwtErrorMiddleware);
    this.app.use(errorMiddleware);
  }

}
