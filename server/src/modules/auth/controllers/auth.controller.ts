import { type CookieOptions, type Request, type Response } from "express";
import { resendSignUpOtpSchema, signInSchema, signUpSchema, signUpVerifySchema } from "@/modules/auth/validators/auth.schema.js";
import type { AuthService } from "@/modules/auth/services/auth.service.js";
import { durationToMs } from "@/shared/utils/duration.js";
import { UnauthorizedError } from "@/shared/errors/unauthorized.error.js";


export class AuthController {
    constructor(private readonly authService: AuthService) {}

    signUp = async (req: Request, res: Response): Promise<void> => {
        const data = signUpSchema.parse(req.body)
        const result = await this.authService.signUp(data)
        const { password, ...userWithoutPassword } = result.user
        res.status(201).json({ message: "success", userWithoutPassword});
    }

    signIn = async (req: Request, res: Response): Promise<void> => {
        const data = signInSchema.parse(req.body)
        const result = await this.authService.signIn(data) 
        this.setAccessCookie(res, result.accessToken)
        this.setRefreshCookie(res, result.refreshToken)
        this.setCsrfCookie(res, result.csrfToken)
        const { refreshToken, ...response } = result;
        res.status(200).json({ message: "success", response })
    }

    signUpVerify = async (req: Request, res: Response): Promise<void> => {
        const data = signUpVerifySchema.parse(req.body)
        const result = await this.authService.signUpVerify(data)
        this.setAccessCookie(res, result.accessToken)
        this.setRefreshCookie(res, result.refreshToken)
        this.setCsrfCookie(res, result.csrfToken)
        const { refreshToken, ...response } = result;
        res.status(200).json({ message: "success", response })
    }

    resendSignUpOtp = async (req: Request, res: Response): Promise<void> => {
        const { email } = resendSignUpOtpSchema.parse(req.body);
        await this.authService.resendSignUpOtp({ email });
        res.status(200).json({
            message: "OTP resent successfully",
        });
    };

    refreshToken = async (req: Request, res: Response): Promise<void> => {
        const token = this.getRefreshToken(req)
        if (!token) { throw new UnauthorizedError("Authentication required"); }
        const tokens = await this.authService.rotateRefreshToken(token)
        if (!tokens) { throw new UnauthorizedError("Authentication required"); }
        this.setAccessCookie(res, tokens.newAccessToken)
        this.setRefreshCookie(res, tokens.newRefreshToken)
        res.status(200).json({ 
            message: "Successfully Refreshed Token", 
            accessToken: tokens.newAccessToken
        })
    }

    signOut = async (req: Request, res: Response): Promise<void> => {
        const token = this.getRefreshToken(req)
        if (!token) { throw new UnauthorizedError("Authentication required"); }
        await this.authService.revokeSession(token)
        this.clearAuthCookies(res)
        res.status(200).json({ message: "Sign-out Successful"})
    }

    signOutAll = async (req: Request, res: Response): Promise<void> => {
        await this.authService.revokeAllUserSessions(req.user!.userId);
        this.clearAuthCookies(res);
        res.status(200).json({ message: "Sign-out Successful for all Devices" })
    }

    private setAccessCookie(res: Response, token: string) {
        res.cookie("accessToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: durationToMs(process.env.JWT_EXPIRES_IN!),
            path: "/",
        });
    }

    private setRefreshCookie(res: Response, token: string) {
        res.cookie("refreshToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: durationToMs(process.env.REFRESH_EXPIRES_IN!),
            path: "/",
        });
    }

    private setCsrfCookie(res: Response, token: string) {
        res.cookie("csrfToken", token, {
            httpOnly: false,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
        });
    }

    private clearCookieCentral(res: Response, cookie: string, payload: CookieOptions): void {
        res.clearCookie(cookie, {
            httpOnly: true,
            secure: true,
            sameSite: "lax",
            path: "/",
            ... payload
        })
    }

    private clearAuthCookies(res: Response): void {
        this.clearCookieCentral(res, "accessToken", {
            secure: process.env.NODE_ENV === "production",
        })
        this.clearCookieCentral(res, "refreshToken", {
            secure: process.env.NODE_ENV === "production",
        })
        this.clearCookieCentral(res, "csrfToken", {
            httpOnly: false,
            secure: process.env.NODE_ENV === "production",
        })
    }

    private getRefreshToken(req: Request): string | undefined {
        const authHeader = req.headers.authorization || '';
        const [scheme, tokenFromHeader] = authHeader.split(' ');
        const tokenFromCookie = req.cookies?.refreshToken;
        const token = scheme === 'Bearer' && tokenFromHeader ? tokenFromHeader : tokenFromCookie;
        return token
    }

    
}