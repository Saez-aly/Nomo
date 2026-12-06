// [NOMO-UI] Temporary. This module supports the Phase 1 status screen only.
// Delete this file and src/pages/StatusPage.tsx once Phase 2 is complete.
import { apiGet } from '../lib/apiClient';

export interface HealthData {
  ok: boolean;
  server: string;
  database: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
  timestamp: string;
}

/** Fetches live server + DB status from GET /api/health. */
export function fetchHealth(): Promise<HealthData> {
  return apiGet<HealthData>('/health');
}
