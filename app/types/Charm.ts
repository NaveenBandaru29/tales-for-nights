import type { Reactions } from './index';

export interface Charm extends Partial<Reactions> {
    _id: string;
    content: string;
    pinned: boolean;
    tags: string[]
    /** Name for readers: the guest or the owner's display name. Null when there is none to show. */
    author?: string | null;
    authorId?: string | null;
    status?: 'published' | 'draft';
    publishAt?: string | null;
    /** Only on deleted pieces. */
    deletedByAdmin?: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface CharmFormData {
    content: string;
    pinned: boolean
    tags: string[]
}

export interface PaginationParams {
    page?: number;
    limit?: number;
    query?: string;
    /** Only the signed-in user's own pieces, drafts included. */
    mine?: boolean;
}

export interface PaginatedResponse {
    data: Charm[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
    success: boolean;
}