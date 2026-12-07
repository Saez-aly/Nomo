// [NOMO-UI] Temporary. Delete once Phase 2 is complete.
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

export function fetchHealth(): Promise<HealthData> {
  return apiGet<HealthData>('/health');
}