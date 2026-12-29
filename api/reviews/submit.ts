import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { executeStatement } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

const reviewSubmitSchema = z.object({
  name: z.string().trim().min(2).max(100),
  city: z.string().trim().max(100).optional().default(''),
  country: z.string().trim().max(100).optional().default(''),
  language: z.enum(['en', 'hi']).optional().default('en'),
  rating: z.number().int().min(1).max(5).default(5),
  topic: z.string().trim().max(160).optional().default(''),
  comment: z.string().trim().min(5).max(1500),
});

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!allowMethods(req, res, ['POST'])) return;

  try {
    const input = reviewSubmitSchema.parse(parseJsonBody(req));
    const id = `rev-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

    await executeStatement(
      `INSERT INTO reviews (id, name, city, country, language, rating, topic, comment, is_approved)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, FALSE)`,
      [id, input.name, input.city, input.country, input.language, input.rating, input.topic, input.comment]
    );

    sendJson(res, 201, {
      pendingApproval: true,
      review: { id, ...input, isApproved: false, createdAt: new Date().toISOString() },
    });
  } catch (err) {
    handleApiError(res, err);
  }
}

