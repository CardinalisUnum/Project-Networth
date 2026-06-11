export type Priority = "VIP" | "KEY" | "STANDARD";

export type ContactField =
  | "DESIGN"
  | "ENGINEERING"
  | "PRODUCT"
  | "INVESTMENT"
  | "STARTUP"
  | "MARKETING"
  | "OPERATIONS"
  | "LEGAL"
  | "FINANCE"
  | "RESEARCH"
  | "OTHER";

export type ContactSource =
  | "MANUAL"
  | "BUSINESS_CARD_SCAN"
  | "QR_CODE"
  | "IMPORT_CSV"
  | "LINKEDIN_IMPORT";

export interface Contact {
  id: string;
  userId: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  company?: string | null;
  role?: string | null;
  linkedinUrl?: string | null;
  website?: string | null;
  priority: Priority;
  field: ContactField;
  anchorNote?: string | null;
  notes?: string | null;
  tags: string[];
  warmthScore: number;
  lastContactedAt?: string | null;
  reminderDate?: string | null;
  reminderNote?: string | null;
  conversationStarters: string[];
  source: ContactSource;
  cardImageUrl?: string | null;
  mutualIds: string[];
  createdAt: string;
  updatedAt: string;
}
