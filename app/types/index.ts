export interface Tale {
  _id: string;
  title: string;
  description: string;
  content: string;
  tags: string[];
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
  password: string; // This would be hashed
  isAdmin: boolean;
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