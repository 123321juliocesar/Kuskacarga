export class AppError extends Error {
    constructor(public status: number, public code: string, message: string) { super(message); this.name = 'AppError'; }
}
export function requireFound<T>(v: T | null | undefined, message = 'Recurso no encontrado'): T { if (v == null)
    throw new AppError(404, 'NOT_FOUND', message); return v; }
export function ensure(condition: unknown, message: string, status = 409): asserts condition { if (!condition)
    throw new AppError(status, status === 403 ? 'FORBIDDEN' : 'BUSINESS_RULE', message); }
