// lib/request.ts
import type { NextRequest } from 'next/server';

const MAX_PAGE_SIZE = 50;
const MAX_PAGE = 100_000;
const MAX_SEARCH = 100;

/** The body as an object, or null when it is not one. Broken JSON never throws. */
export async function readJsonObject(request: NextRequest): Promise<Record<string, unknown> | null> {
  const body: unknown = await request.json().catch(() => null);
  return body !== null && typeof body === 'object' && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : null;
}

/** The search words from the address, cut to a safe length. */
export const readSearch = (searchParams: URLSearchParams) =>
  (searchParams.get('search') || '').trim().slice(0, MAX_SEARCH);

/** `page` and `limit` from the address, kept inside safe bounds. */
export function readPaging(searchParams: URLSearchParams): { page: number; limit: number } {
  const read = (name: string, fallback: number, max: number) =>
    Math.min(max, Math.max(1, parseInt(searchParams.get(name) || '', 10) || fallback));

  return { page: read('page', 1, MAX_PAGE), limit: read('limit', 10, MAX_PAGE_SIZE) };
}
