export type EventCategory =
  | "CONFERENCE"
  | "MEETUP"
  | "WORKSHOP"
  | "DINNER"
  | "NETWORKING"
  | "INTERVIEW"
  | "COFFEE"
  | "ONLINE"
  | "OTHER";

export interface Event {
  id: string;
  userId: string;
  title: string;
  description?: string | null;
  category: EventCategory;
  date: string;
  location?: string | null;
  venue?: string | null;
  imageUrl?: string | null;
  url?: string | null;
  createdAt: string;
  updatedAt: string;
}
