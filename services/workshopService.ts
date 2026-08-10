import { apiService } from "./apiFetch";
import { API_ENDPOINTS, buildEndpoint } from "./endpoints";

export interface CatalogItem {
  id: string;
  name: string;
}

export interface WorkShop {
  id: string;
  name: string;
  address: string;
  phone: string;
  worksShopTypeId?: string;
  worksShopTypeName?: string;
  tradeTypeId?: string;
  tradeTypeName?: string;
}

export interface WorkShopFormData {
  name: string;
  address: string;
  phone: string;
  worksShopTypeId: string;
  tradeTypeId?: string;
}

interface WorkshopApiPayload {
  id?: string;
  name: string;
  address: string;
  phone: string;
  workshopTypeId: string;
  worksShopTypeId: string;
  tradeTypeId?: string;
}

export interface WorkshopPageData {
  items: WorkShop[];
  totalCount: number;
  totalPages: number;
}

export interface WorkshopListResult {
  success: boolean;
  message?: string;
  data: WorkshopPageData;
}

type BackendEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  errors?: string[];
};

class WorkshopService {
  private normalizeCatalogItems(input: any): CatalogItem[] {
    const rawItems = Array.isArray(input)
      ? input
      : Array.isArray(input?.items)
        ? input.items
        : [];

    return rawItems
      .map((item: any) => {
        const rawId = item?.id ?? item?.value ?? item?.code;
        const rawName =
          item?.name ?? item?.label ?? item?.translateValue ?? item?.value;

        if (rawId === undefined || rawId === null) {
          return null;
        }

        return {
          id: String(rawId),
          name: String(rawName ?? rawId),
        } as CatalogItem;
      })
      .filter((item: CatalogItem | null): item is CatalogItem => Boolean(item));
  }

  private mapToApiPayload(
    data: WorkShopFormData,
    id?: string,
  ): WorkshopApiPayload {
    return {
      ...(id ? { id } : {}),
      name: data.name,
      address: data.address,
      phone: data.phone,
      workshopTypeId: data.worksShopTypeId,
      worksShopTypeId: data.worksShopTypeId,
      tradeTypeId: data.tradeTypeId || undefined,
    };
  }

  private normalizeWorkshop(item: any): WorkShop {
    return {
      id: item?.id,
      name: item?.name,
      address: item?.address,
      phone: item?.phone,
      worksShopTypeId: item?.worksShopTypeId ?? item?.workshopTypeId,
      worksShopTypeName: item?.worksShopTypeName ?? item?.workshopTypeName,
      tradeTypeId: item?.tradeTypeId,
      tradeTypeName: item?.tradeTypeName,
    };
  }

  private normalizePaged(input: any, fallbackPage = 1): WorkshopPageData {
    const data = input?.data ?? input ?? {};
    const itemsRaw = Array.isArray(data.items)
      ? data.items
      : Array.isArray(data)
        ? data
        : [];
    const items = itemsRaw.map((item: any) => this.normalizeWorkshop(item));
    const totalCount = data.totalCount ?? items.length ?? 0;
    const totalPages = data.totalPages ?? 1;

    return {
      items,
      totalCount,
      totalPages,
    };
  }

  async getWorksShopPaged(page = 1, search = ""): Promise<WorkshopListResult> {
    const endpoint = buildEndpoint(API_ENDPOINTS.WORKSHOPS.LIST, {
      pageNumber: page,
      pageSize: 10,
      sortBy: "createdAt",
      order: "desc",
      globalSearch: search,
    });

    const response = await apiService.get<any>(endpoint);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<any>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: this.normalizePaged(envelope.data ?? payload, page),
      };
    }

    return {
      success: true,
      data: this.normalizePaged(payload, page),
    };
  }

  async getByIdWorksShop(
    id: string,
  ): Promise<{ success: boolean; message?: string; data?: WorkShop }> {
    const response = await apiService.get<any>(
      API_ENDPOINTS.WORKSHOPS.DETAIL(id),
    );
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<WorkShop>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: envelope.data ? this.normalizeWorkshop(envelope.data) : undefined,
      };
    }

    return {
      success: true,
      data: this.normalizeWorkshop(payload),
    };
  }

  async createWorksShop(
    data: WorkShopFormData,
  ): Promise<{ success: boolean; message?: string; data?: WorkShop }> {
    const body = this.mapToApiPayload(data);
    const response = await apiService.post<any>(
      API_ENDPOINTS.WORKSHOPS.CREATE,
      body,
    );
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<WorkShop>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: envelope.data ? this.normalizeWorkshop(envelope.data) : undefined,
      };
    }

    return { success: true, data: this.normalizeWorkshop(payload) };
  }

  async editWorksShop(
    id: string,
    data: WorkShopFormData,
  ): Promise<{ success: boolean; message?: string; data?: WorkShop }> {
    const body = this.mapToApiPayload(data, id);
    const response = await apiService.put<any>(
      API_ENDPOINTS.WORKSHOPS.UPDATE(id),
      body,
    );
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<WorkShop>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: envelope.data ? this.normalizeWorkshop(envelope.data) : undefined,
      };
    }

    return { success: true, data: this.normalizeWorkshop(payload) };
  }

  async deleteWorksShop(
    id: string,
  ): Promise<{ success: boolean; message?: string }> {
    const response = await apiService.delete<any>(
      API_ENDPOINTS.WORKSHOPS.DELETE(id),
    );
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<null>;
      return { success: Boolean(envelope.success), message: envelope.message };
    }

    return { success: true };
  }

  async getworkShopType(): Promise<{
    success: boolean;
    message?: string;
    data: CatalogItem[];
  }> {
    const response = await apiService.get<any>(API_ENDPOINTS.WORKSHOPS.TYPES);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<CatalogItem[]>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: this.normalizeCatalogItems(envelope.data),
      };
    }

    return { success: true, data: this.normalizeCatalogItems(payload) };
  }

  async getTradeType(): Promise<{
    success: boolean;
    message?: string;
    data: CatalogItem[];
  }> {
    const response = await apiService.get<any>(
      API_ENDPOINTS.WORKSHOPS.TRADE_TYPES,
    );
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<CatalogItem[]>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: this.normalizeCatalogItems(envelope.data),
      };
    }

    return { success: true, data: this.normalizeCatalogItems(payload) };
  }
}

export const workshopService = new WorkshopService();
export default workshopService;
