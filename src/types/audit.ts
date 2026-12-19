// За відповіддю бека: nova_poshta_server/src/audit (GET /audit — лише root)
export interface AuditItem {
  _id: string;
  username: string;
  action: string;
  label: string;
  target: string;
  ip: string;
  createdAt: string;
}

export interface AuditPage {
  items: AuditItem[];
  total: number;
  page: number;
  limit: number;
}
