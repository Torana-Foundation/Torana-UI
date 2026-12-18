import { iamMockStore } from '@/src/mocks/iamStore';
import { API_CONFIG, API_ENDPOINTS, apiRequest } from '@/src/services/apiClient';
import type { DashboardOverviewSummary } from '@/src/types/iam';

export const dashboardService = {
  async getOverview(): Promise<DashboardOverviewSummary> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 160));
      return iamMockStore.getDashboardSummary();
    }

    return apiRequest<DashboardOverviewSummary>(API_ENDPOINTS.dashboard.overview, {
      method: 'GET',
    });
  },
};
