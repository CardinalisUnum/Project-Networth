export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  headline?: string | null;
  createdAt: string;
  updatedAt: string;
}
