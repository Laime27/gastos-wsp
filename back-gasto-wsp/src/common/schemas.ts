import { z } from 'zod';

export const idParam = z.coerce.number().int().positive();

export const idField = z.number().int().positive();

export const money = z.number().int().positive().max(2_000_000_000);
