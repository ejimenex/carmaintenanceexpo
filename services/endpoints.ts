// API endpoints configuration
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
    FORGOT_PASSWORD: "/auth/forgot-password",
    RESET_PASSWORD: "/auth/reset-password",
    VERIFY_EMAIL: "/auth/verify-email",
    CHANGE_PASSWORD: "/auth/change-password",
  },

  // User management
  USERS: {
    BASE: "/users",
    PROFILE: "/userpreference",
    CREATE_PROFILE: "/userpreference",
    UPLOAD_AVATAR: "/users/avatar",
    CHANGE_PASSWORD: "/users/change-password",
  },

  // Maintenance requests
  MAINTENANCE: {
    BASE: "/maintenance",
    REQUESTS: "/maintenance/requests",
    CREATE_REQUEST: "/maintenance/requests",
    UPDATE_REQUEST: (id: string) => `/maintenance/requests/${id}`,
    DELETE_REQUEST: (id: string) => `/maintenance/requests/${id}`,
    ASSIGN_REQUEST: (id: string) => `/maintenance/requests/${id}/assign`,
    COMPLETE_REQUEST: (id: string) => `/maintenance/requests/${id}/complete`,
    CANCEL_REQUEST: (id: string) => `/maintenance/requests/${id}/cancel`,
  },

  // Equipment management
  EQUIPMENT: {
    BASE: "/equipment",
    LIST: "/equipment",
    CREATE: "/equipment",
    UPDATE: (id: string) => `/equipment/${id}`,
    DELETE: (id: string) => `/equipment/${id}`,
    DETAILS: (id: string) => `/equipment/${id}`,
    MAINTENANCE_HISTORY: (id: string) => `/equipment/${id}/maintenance-history`,
  },

  // Work orders
  WORK_ORDERS: {
    BASE: "/work-orders",
    LIST: "/work-orders",
    CREATE: "/work-orders",
    UPDATE: (id: string) => `/work-orders/${id}`,
    DELETE: (id: string) => `/work-orders/${id}`,
    DETAILS: (id: string) => `/work-orders/${id}`,
    ASSIGN: (id: string) => `/work-orders/${id}/assign`,
    COMPLETE: (id: string) => `/work-orders/${id}/complete`,
  },

  // Workshops
  WORKSHOPS: {
    BASE: "/trade",
    LIST: "/trade",
    CREATE: "/trade",
    DETAIL: (id: string) => `/trade/${id}`,
    UPDATE: (id: string) => `/trade/${id}`,
    DELETE: (id: string) => `/trade/${id}`,
    TYPES: "/workShopType",
    TRADE_TYPES: "/tradeType",
  },

  // Expense types
  EXPENSE_TYPES: {
    CREATE: "/expensetype",
    LIST_BY_USER: "/expensetype/getallbyuser",
  },

  // Expenses
  EXPENSES: {
    LIST: "/expense",
    CREATE: "/expense",
    UPDATE: (id: string) => `/expense/${id}`,
    DELETE: (id: string) => `/expense/${id}`,
  },

  // Dashboard
  DASHBOARD: {
    STATS: "/dashboard",
    RECENT_ACTIVITY: "/dashboard/recent-activity",
    UPCOMING_MAINTENANCE: "/dashboard/upcoming-maintenance",
    OVERDUE_TASKS: "/dashboard/overdue-tasks",
  },

  // Notifications
  NOTIFICATIONS: {
    BASE: "/notifications",
    LIST: "/notifications",
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: "/notifications/mark-all-read",
    DELETE: (id: string) => `/notifications/${id}`,
  },

  // Reports
  REPORTS: {
    BASE: "/reports",
    MAINTENANCE_SUMMARY: "/reports/maintenance-summary",
    EQUIPMENT_STATUS: "/reports/equipment-status",
    WORK_ORDER_REPORT: "/reports/work-orders",
    EXPORT: "/reports/export",
  },

  // File uploads
  UPLOADS: {
    BASE: "/uploads",
    IMAGE: "/uploads/image",
    DOCUMENT: "/uploads/document",
    DELETE: (id: string) => `/uploads/${id}`,
  },
} as const;

// Helper function to build query strings
export const buildQueryString = (params: Record<string, any>): string => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      if (Array.isArray(value)) {
        value.forEach((item) => searchParams.append(key, item.toString()));
      } else {
        searchParams.append(key, value.toString());
      }
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

// Helper function to build endpoint with query parameters
export const buildEndpoint = (
  endpoint: string,
  queryParams?: Record<string, any>,
): string => {
  if (!queryParams) return endpoint;
  return `${endpoint}${buildQueryString(queryParams)}`;
};
