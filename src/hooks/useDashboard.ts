import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/src/services/dashboardService';

export function useDashboardOverview() {
  return useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: () => dashboardService.getOverview(),
    staleTime: 10_000,
  });
}
