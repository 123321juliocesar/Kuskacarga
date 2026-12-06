import { RequestHandler } from 'express';
import { z } from 'zod';
import { Actor } from '../utils/types';
import { pageDto, uuid } from '../dtos/common.dto';
export function endpoint<S extends z.ZodTypeAny>(schema: S, fn: (a: Actor, b: z.output<S>, id: string) => Promise<unknown>, status = 200): RequestHandler { return async (req, res, next) => { try {
    const body = schema.parse(req.body ?? {});
    const id = req.params.id === undefined ? '' : uuid.parse(req.params.id);
    const data = await fn(req.actor!, body, id);
    res.status(status).json({ data });
}
catch (e) {
    next(e);
} }; }
export function listing(fn: (a: Actor, p: {
    limit: number;
    offset: number;
}) => Promise<unknown>): RequestHandler { return async (req, res, next) => { try {
    res.json({ data: await fn(req.actor!, pageDto.parse(req.query)) });
}
catch (e) {
    next(e);
} }; }
export function listingId(fn: (a: Actor, id: string, p: {
    limit: number;
    offset: number;
}) => Promise<unknown>): RequestHandler { return async (req, res, next) => { try {
    res.json({ data: await fn(req.actor!, uuid.parse(req.params.id), pageDto.parse(req.query)) });
}
catch (e) {
    next(e);
} }; }
