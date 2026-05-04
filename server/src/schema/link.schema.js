import z from 'zod';

export const LinkSchema = z.object({
    originalUrl: z.string(),
    shortUrl: z.string(),
});

export const LinkUpdateSchema = z.object({
    originalUrl: z.string().optional(),
    shortUrl: z.string().optional(),
});