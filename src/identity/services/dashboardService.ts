import { iamMockStore } from '@/src/identity/mocks/iamStore';
import { API_CONFIG, API_ENDPOINTS, apiRequest } from '@/src/shared/services/apiClient';
import type { DashboardOverviewSummary } from '@/src/identity/types/iam';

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
