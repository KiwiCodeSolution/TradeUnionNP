export type CspReportList = {
  limitReached: boolean;
  groups: CspReportGroup[];
};

export type CspReportGroup = {
  directive: string;
  blocked: string;
  page: string;
  count: number;
  lastSeen: string;
};
