import { apiService } from "./apiFetch";

export interface AppNotification {
  id: string;
  userId: string;
  isRead: boolean;
  title: string;
  message: string;
  notificationTypeName?: string;
  color?: string;
  icon?: string;
  createdDate?: string;
  readDate?: string;
  allUser?: boolean;
  users?: string[] | null;
  notificationId?: string;
}

type BackendEnvelope<T> = {
  success?: boolean;
  message?: string | null;
  data?: T;
  errors?: string[];
};

class NotificationService {
  private normalizeItem(item: any): AppNotification {
    return {
      id: String(item?.id ?? ""),
      userId: String(item?.userId ?? ""),
      isRead: Boolean(item?.isRead),
      title: String(item?.title ?? ""),
      message: String(item?.message ?? ""),
      notificationTypeName: item?.notificationTypeName
        ? String(item.notificationTypeName)
        : undefined,
      color: item?.color ? String(item.color) : undefined,
      icon: item?.icon ? String(item.icon) : undefined,
      createdDate: item?.createdDate ? String(item.createdDate) : undefined,
      readDate: item?.readDate ? String(item.readDate) : undefined,
      allUser: item?.allUser === undefined ? undefined : Boolean(item.allUser),
      users: Array.isArray(item?.users)
        ? item.users.map((entry: any) => String(entry))
        : null,
      notificationId: item?.notificationId
        ? String(item.notificationId)
        : undefined,
    };
  }

  async getNotifications(): Promise<{
    success: boolean;
    message?: string;
    data: AppNotification[];
    errors?: string[];
  }> {
    const response = await apiService.get<any>("/notification");
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<any[]>;
      const rows = Array.isArray(envelope.data) ? envelope.data : [];
      return {
        success: Boolean(envelope.success),
        message: envelope.message ?? undefined,
        errors: envelope.errors,
        data: rows.map((item) => this.normalizeItem(item)),
      };
    }

    const rows = Array.isArray(payload) ? payload : [];
    return {
      success: true,
      data: rows.map((item) => this.normalizeItem(item)),
    };
  }

  async markAsRead(notificationId: string): Promise<{
    success: boolean;
    message?: string;
    data?: boolean;
    errors?: string[];
  }> {
    const response = await apiService.put<any>(
      `/notification/MarkAsRead/${notificationId}`,
      {},
    );

    const payload = response.data;
    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<boolean>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message ?? undefined,
        data: Boolean(envelope.data),
        errors: envelope.errors,
      };
    }

    return {
      success: true,
      data: Boolean(payload),
    };
  }

  async getUnreadCountByUser(): Promise<{
    success: boolean;
    message?: string;
    data: number;
    errors?: string[];
  }> {
    const response = await apiService.get<any>("/notification/GetCountUnReadByUser");
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<number>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message ?? undefined,
        data: Number(envelope.data ?? 0),
        errors: envelope.errors,
      };
    }

    return {
      success: true,
      data: Number(payload ?? 0),
    };
  }
}

export const notificationService = new NotificationService();
export default notificationService;
