// The longest text each field of a sent piece may have. Shared by the form, the
// API and the Submission model.
export const submissionLimits = {
  authorName: 120,
  authorEmail: 200,
  title: 200,
  description: 2000,
} as const;
