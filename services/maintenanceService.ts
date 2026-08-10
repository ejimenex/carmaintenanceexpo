import { apiService } from './apiFetch';
import { API_ENDPOINTS, buildEndpoint } from './endpoints';
import { MaintenanceRequest, PaginationParams } from './types';

export interface CreateMaintenanceRequest {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  location: string;
  dueDate?: string;
  attachments?: string[];
}

export interface UpdateMaintenanceRequest {
  title?: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  category?: string;
  location?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assignedTo?: string;
  dueDate?: string;
  attachments?: string[];
}

export interface MaintenanceFilters extends PaginationParams {
  status?: string;
  priority?: string;
  category?: string;
  assignedTo?: string;
  createdBy?: string;
  dateFrom?: string;
  dateTo?: string;
}

class MaintenanceService {
  // Get all maintenance requests with optional filters
  async getMaintenanceRequests(filters?: MaintenanceFilters) {
    const endpoint = buildEndpoint(API_ENDPOINTS.MAINTENANCE.REQUESTS, filters);
    return apiService.get<MaintenanceRequest[]>(endpoint);
  }

  // Get a specific maintenance request by ID
  async getMaintenanceRequest(id: string) {
    return apiService.get<MaintenanceRequest>(`${API_ENDPOINTS.MAINTENANCE.REQUESTS}/${id}`);
  }

  // Create a new maintenance request
  async createMaintenanceRequest(data: CreateMaintenanceRequest) {
    return apiService.post<MaintenanceRequest>(API_ENDPOINTS.MAINTENANCE.CREATE_REQUEST, data);
  }

  // Update an existing maintenance request
  async updateMaintenanceRequest(id: string, data: UpdateMaintenanceRequest) {
    return apiService.put<MaintenanceRequest>(API_ENDPOINTS.MAINTENANCE.UPDATE_REQUEST(id), data);
  }

  // Delete a maintenance request
  async deleteMaintenanceRequest(id: string) {
    return apiService.delete(API_ENDPOINTS.MAINTENANCE.DELETE_REQUEST(id));
  }

  // Assign a maintenance request to a technician
  async assignMaintenanceRequest(id: string, assignedTo: string) {
    return apiService.post(API_ENDPOINTS.MAINTENANCE.ASSIGN_REQUEST(id), { assignedTo });
  }

  // Mark a maintenance request as completed
  async completeMaintenanceRequest(id: string, notes?: string) {
    return apiService.post(API_ENDPOINTS.MAINTENANCE.COMPLETE_REQUEST(id), { notes });
  }

  // Cancel a maintenance request
  async cancelMaintenanceRequest(id: string, reason?: string) {
    return apiService.post(API_ENDPOINTS.MAINTENANCE.CANCEL_REQUEST(id), { reason });
  }

  // Get maintenance requests by status
  async getMaintenanceRequestsByStatus(status: string, filters?: PaginationParams) {
    const queryParams = { ...filters, status };
    const endpoint = buildEndpoint(API_ENDPOINTS.MAINTENANCE.REQUESTS, queryParams);
    return apiService.get<MaintenanceRequest[]>(endpoint);
  }

  // Get maintenance requests assigned to a specific user
  async getMyMaintenanceRequests(filters?: PaginationParams) {
    const queryParams = { ...filters, assignedTo: 'me' };
    const endpoint = buildEndpoint(API_ENDPOINTS.MAINTENANCE.REQUESTS, queryParams);
    return apiService.get<MaintenanceRequest[]>(endpoint);
  }

  // Get overdue maintenance requests
  async getOverdueMaintenanceRequests(filters?: PaginationParams) {
    const queryParams = { ...filters, overdue: true };
    const endpoint = buildEndpoint(API_ENDPOINTS.MAINTENANCE.REQUESTS, queryParams);
    return apiService.get<MaintenanceRequest[]>(endpoint);
  }

  // Get maintenance statistics
  async getMaintenanceStats() {
    return apiService.get(API_ENDPOINTS.DASHBOARD.STATS);
  }
}

export const maintenanceService = new MaintenanceService();
export default maintenanceService;
