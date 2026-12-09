export interface ActivityLogEntry {
  _id: string;
  action: string;
  target: string;
  // The record's name when it was logged; null if it had none
  name: string | null;
  // Populated by the server; null if the user has since been deleted
  userId: { _id: string; username: string } | null;
  createdAt: string;
}

export interface ActivityPage {
  logs: ActivityLogEntry[];
  page: number;
  totalPages: number;
  total: number;
}
