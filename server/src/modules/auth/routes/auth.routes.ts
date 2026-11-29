import { Router, type RequestHandler } from "express";
import { AuthController } from "@/modules/auth/controllers/auth.controller.js";
import type { AuthService } from "@/modules/auth/services/auth.service.js";
import { otpResendLimiter, refreshTokenLimiter, signInLimiter, signUpLimiter, signUpVerifyLimiter } from "@/shared/middlewares/rate-limit.middleware.js";

export class AuthRoutes {

    public readonly router: Router
    private readonly authController: AuthController
    private readonly authMiddleware: RequestHandler
    private readonly csrfMiddleware: RequestHandler

    constructor(authService: AuthService, authMiddleware: RequestHandler, csrfMiddleware: RequestHandler) {
        this.router = Router()
        this.authController = new AuthController(authService)
        this.authMiddleware = authMiddleware
        this.csrfMiddleware = csrfMiddleware
        this.setupRoutes()
    }

    private setupRoutes(): void {
        this.router.post('/sign-up', signUpLimiter, this.authController.signUp);
        this.router.post('/sign-in', signInLimiter, this.authController.signIn);
        this.router.post('/sign-up/verify', signUpVerifyLimiter, this.authController.signUpVerify);
        this.router.post('/sign-up/resend-otp', otpResendLimiter, this.authController.resendSignUpOtp);
        this.router.post('/refresh-token', refreshTokenLimiter, this.csrfMiddleware, this.authController.refreshToken);
        this.router.post('/sign-out', this.authMiddleware, this.csrfMiddleware, this.authController.signOut);
        this.router.post('/sign-out-all', this.authMiddleware, this.csrfMiddleware, this.authController.signOutAll);
    }

}