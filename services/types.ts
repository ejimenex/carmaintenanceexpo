// Common API types that can be used across the application

export interface User {
  id: string;
  username: string;
  name: string;
  role: string;
  email?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  token: string;
  refreshToken: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Use the standardized ApiResponse for paginated data
export interface PaginatedResponse<T> {
  data: T[];
  message?: string;
  success: boolean;
  errors?: string[];
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
}

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  category: string;
  location: string;
  assignedTo?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  completedAt?: string;
  attachments?: string[];
}

export interface Equipment {
  id: string;
  name: string;
  type: string;
  model: string;
  serialNumber: string;
  location: string;
  status: 'active' | 'inactive' | 'maintenance' | 'retired';
  lastMaintenance?: string;
  nextMaintenance?: string;
  warrantyExpiry?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkOrder {
  id: string;
  title: string;
  description: string;
  equipmentId: string;
  assignedTo: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  scheduledDate: string;
  estimatedDuration: number;
  actualDuration?: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  userId: string;
  createdAt: string;
  actionUrl?: string;
}

export interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  completedRequests: number;
  overdueRequests: number;
  totalEquipment: number;
  activeEquipment: number;
  maintenanceDue: number;
  totalMaintenances: number;
  totalCost: number;
  totalCostPart: number;
  totalCostFuel: number;
  totalCostTaxes: number;
  totalCostInsurance: number;
  totalCostMaintenance: number;
  lastUpdate: string;
  recentActivity: any[];
}
