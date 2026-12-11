/** Rows returned by /api/admin/test-attempts: the result is always educational, never a diagnosis. */
export type TestCode = 'LETTER-READING' | 'COMFORT-QUESTIONNAIRE';

export interface AdminTestAttempt {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  testCode: TestCode;
  completedAt: string;
  resultScore: number | null;
  interpretation: string | null;
}

export interface AdminUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

/** Body of POST/PUT /api/admin/test-attempts. */
export interface TestAttemptRequest {
  userId: number;
  testCode: TestCode;
  resultScore: number | null;
  interpretation: string | null;
  completedAt: string | null;
}
