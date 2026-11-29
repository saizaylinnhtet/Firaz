import { rateLimit, type RateLimitRequestHandler } from 'express-rate-limit'

export const createRateLimiter = (windowMs: number, limit: number, skipSuccessfulRequests?: boolean): RateLimitRequestHandler => {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: 'draft-8', 
        legacyHeaders: false,
        ipv6Subnet: 56,
        message: "Too many Requests, please try again later",
        skipSuccessfulRequests: skipSuccessfulRequests ?? false,
    })
}