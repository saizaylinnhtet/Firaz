import type { NextFunction, Request, Response } from "express"
import { ForbiddenError } from "@/shared/errors/forbidden.error.js";
import { type CsrfService } from "@/shared/services/csrf.service.js";


export const createCsrfMiddleware = (csrfService: CsrfService) => {
    return (req: Request, res: Response, next: NextFunction) => {

        // Mobile Bearer authentication
        const authHeader = req.headers.authorization;
        if (authHeader?.startsWith("Bearer ")) {
            return next();
        }

        // Browser cookie authentication
        const csrfHeader = req.headers["x-csrf-token"];
        const csrfCookie = req.cookies?.csrfToken;

        if (
            typeof csrfHeader !== "string" ||
            typeof csrfCookie !== "string"
        ) {
            throw new ForbiddenError("CSRF token missing or invalid");
        }

        const [token, signature, ...extra] = csrfHeader.split(".");

        if (!token || !signature || extra.length > 0) {
            throw new ForbiddenError("Invalid CSRF token format");
        }
        if (csrfHeader !== csrfCookie) {
            throw new ForbiddenError("CSRF token mismatch");
        }
        if (!csrfService.verifyToken(token, signature)) {
            throw new ForbiddenError("Invalid CSRF token");
        }
        next();
    };
};