// [NOMO-UI] Temporary. Supports the Phase 1 status screen only.
// Delete when Phase 2 dashboard is complete.
import { useQuery } from '@tanstack/react-query';
import { fetchHealth } from '../data/health';

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn:  fetchHealth,
    retry:    1,
    // [NOMO-CONFIG] Poll every 10 s so the status screen shows live state.
    refetchInterval: 10_000,
  });
}
