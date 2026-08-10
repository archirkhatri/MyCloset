import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard';

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn:  dashboardService.getStats,
    staleTime: 1000 * 60, // 1 minute
  });
}
