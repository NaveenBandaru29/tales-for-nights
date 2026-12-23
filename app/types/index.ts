export interface Tale {
  _id: string;
  title: string;
  description: string;
  content: string;
  tags: string[];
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
export interface Tag {
  value: string;
  label: string;
}
export interface User {
  id: string;
  username: string;
  name: string;
  isAdmin: boolean;
}

/** An account as the users page lists it. */
export interface ManagedUser {
  id: string;
  username: string;
  name: string;
  isAdmin: boolean;
  isActive: boolean;
  createdAt: string | null;
}

/** One account with everything it gave at signup. */
export interface UserDetails extends ManagedUser {
  email: string;
  phone: string;
  /** `YYYY-MM-DD`, or empty. */
  dateOfBirth: string;
}

export type UserStatus = 'active' | 'deactivated';

export type UserAction = 'deactivate' | 'reactivate' | 'promote' | 'demote';

export interface UserPageResponse {
  success: boolean;
  data: ManagedUser[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

// For API responses
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Simplified form states
export interface TaleFormData {
  title: string;
  description: string;
  content: string;
  tags: string[]
}

export interface LoginFormData {
  username: string;
  password: string;
}

export type SubmissionKind = 'tale' | 'raw' | 'charm';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface Submission {
  _id: string;
  kind: SubmissionKind;
  authorName: string;
  authorEmail: string;
  title?: string;
  description?: string;
  content: string;
  tags: string[];
  rightsAccepted: boolean;
  status: SubmissionStatus;
  reviewNote?: string | null;
  reviewedAt?: string | null;
  publishedId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubmissionReviewPayload {
  action: 'approve' | 'reject';
  // Approve only: true publishes at once, false keeps a draft for publishAt.
  publishNow?: boolean;
  publishAt?: string | null;
  reviewNote?: string;
}

export interface SubmissionReviewResponse {
  success: boolean;
  data: {
    submission: Submission;
    publishedId?: string;
    status?: 'published' | 'draft';
  };
}

export interface SubmissionPageResponse {
  success: boolean;
  data: Submission[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  query?: string;
  /** Only the signed-in user's own pieces, drafts included. */
  mine?: boolean;
}

export interface PaginatedResponse {
  data: Tale[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
  success: boolean;
}