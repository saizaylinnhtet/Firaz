import { randomBytes, createHmac, timingSafeEqual } from "node:crypto";


export class CsrfService {
    private readonly csrfSecret: string
    constructor() {
        if (!process.env.CSRF_SECRET) {
            throw new Error("CSRF Secret not configured properly")
        }
        this.csrfSecret = process.env.CSRF_SECRET
    }
    generateToken(): string {
        return randomBytes(32).toString("hex")
    }
    signToken(token: string): string {
        return createHmac("sha256", this.csrfSecret).update(token).digest("hex");
    }
    createToken(): string {
        const randomToken = this.generateToken()
        const signature = this.signToken(randomToken)
        return `${randomToken}.${signature}`;
    }
    verifyToken(token: string, signature: string): boolean {
        const expectedSignature = this.signToken(token);
        const expectedBuffer = Buffer.from(expectedSignature, "hex");
        const signatureBuffer = Buffer.from(signature, "hex");

        if (expectedBuffer.length !== signatureBuffer.length) {
            return false;
        }
        return timingSafeEqual(expectedBuffer, signatureBuffer);
    }
    
}