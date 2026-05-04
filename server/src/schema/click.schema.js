import z from 'zod';


export const ClickSchema = z.object({
    linkId: z.string(),
    timestamp: z.date(),
    ipAddress: z.string(),
    userAgent: z.string(),
});

export const ClickUpdateSchema = z.object({
    linkId: z.string().optional(),
    timestamp: z.date().optional(),
    ipAddress: z.string().optional(),
    userAgent: z.string().optional(),
});
