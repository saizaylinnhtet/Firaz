export class ForbiddenError extends Error {
    constructor(message: string) {
        super(message)
        this.name = "Forbidden Error"
    }
}