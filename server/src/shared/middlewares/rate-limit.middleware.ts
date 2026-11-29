import { createRateLimiter } from "@/shared/utils/rate-limit.js";

export const signInLimiter = createRateLimiter(15 * 60 * 1000, 10, true);

export const signUpLimiter = createRateLimiter(15 * 60 * 1000, 5);

export const signUpVerifyLimiter = createRateLimiter(15 * 60 * 1000, 10);

export const otpResendLimiter = createRateLimiter(15 * 60 * 1000, 10);

export const refreshTokenLimiter = createRateLimiter(15 * 60 * 1000, 10);