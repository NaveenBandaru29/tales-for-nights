// lib/pieceInput.ts
import type { NextRequest } from 'next/server';
import { readJsonObject } from './request';

/** The most a piece may hold. Far above a long tale, far below what slows the lists. */
export const pieceLimits = {
  title: 300,
  description: 5000,
  content: 200_000,
  tags: 20,
  tag: 60,
} as const;

type TextField = 'title' | 'description' | 'content';

interface PieceInput extends Partial<Record<TextField, string>> {
  tags?: string[];
  pinned?: boolean;
}

const isTagList = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.length <= pieceLimits.tags &&
  value.every((tag) => typeof tag === 'string' && tag.length <= pieceLimits.tag);

/**
 * Read a tale, raw or charm from a request. A field that is missing or empty is
 * left out; the route decides which ones it needs. A field of the wrong type or
 * size gives an error, so it never reaches the database.
 */
export async function readPiece(
  request: NextRequest,
  fields: TextField[]
): Promise<{ piece: PieceInput; error?: undefined } | { error: string }> {
  const body = await readJsonObject(request);
  if (!body) return { error: 'Send the piece as a JSON object.' };

  const piece: PieceInput = {};
  for (const field of fields) {
    const value = body[field];
    if (value === undefined || value === null || value === '') continue;
    if (typeof value !== 'string') return { error: `The ${field} must be text.` };
    if (value.length > pieceLimits[field]) {
      return { error: `The ${field} is too long. Use up to ${pieceLimits[field]} characters.` };
    }
    piece[field] = value;
  }

  if (body.tags !== undefined) {
    if (!isTagList(body.tags)) {
      return { error: `Use up to ${pieceLimits.tags} tags of up to ${pieceLimits.tag} characters.` };
    }
    piece.tags = body.tags;
  }
  if (typeof body.pinned === 'boolean') piece.pinned = body.pinned;

  return { piece };
}
