import { apiService } from "./apiFetch";
import { buildEndpoint } from "./endpoints";

export interface VehicleCreateRequest {
  name: string;
  color: string;
  brandCode: string;
  vehicleTypeId: string;
  vehicleFuelType: string;
  unitType: string;
  vehicleMotorTypeId: string;
  model?: string;
  mileage?: number;
  plateNumber: string;
  year?: number | null;
  imageUrl?: string;
}

export interface VehicleEditRequest extends VehicleCreateRequest {
  id: string;
}

export interface LabelValueDto {
  label: string;
  value: string;
}

export interface VehicleGetRequest {
  id: string;
  color: string;
  brand: string;
  vehicleType: string;
  vehicleMotorType: string;
  name: string;
  brandCode: string;
  vehicleTypeId: string;
  vehicleFuelType: string;
  unitType: string;
  vehicleMotorTypeId: string;
  model?: string;
  mileage?: number;
  plateNumber: string;
  year?: number | null;
  image?: string;
  imageUrl?: string;
}

export interface VehiclePageData {
  items: VehicleGetRequest[];
  totalCount: number;
  totalPages: number;
}

export interface VehicleListResult {
  success: boolean;
  message?: string;
  data: VehiclePageData;
}

export interface VehicleDashboardData {
  vehicleName: string;
  totalMaintenances: number;
  totalCostPart: number;
  totalCostFuel: number;
  totalCostInsurance: number;
  totalCostMaintenance: number;
  totalCostTaxes: number;
  lastUpdate?: string;
}

type BackendEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  errors?: string[];
};

class VehicleService {
  private normalizeVehicle(item: any): VehicleGetRequest {
    return {
      id: String(item?.id ?? ""),
      name: String(item?.name ?? ""),
      plateNumber: String(item?.plateNumber ?? ""),
      color: String(item?.color ?? ""),
      brand: String(item?.brand ?? item?.brandName ?? ""),
      vehicleType: String(item?.vehicleType ?? item?.vehicleTypeName ?? ""),
      vehicleMotorType: String(
        item?.vehicleMotorType ?? item?.vehicleMotorTypeName ?? "",
      ),
      brandCode: String(item?.brandCode ?? ""),
      vehicleTypeId: String(item?.vehicleTypeId ?? ""),
      vehicleFuelType: String(item?.vehicleFuelType ?? ""),
      unitType: String(item?.unitType ?? item?.unitOfMeasure ?? ""),
      vehicleMotorTypeId: String(item?.vehicleMotorTypeId ?? ""),
      model: item?.model ?? "",
      mileage:
        item?.mileage !== undefined && item?.mileage !== null
          ? Number(item.mileage)
          : undefined,
      year:
        item?.year !== undefined && item?.year !== null
          ? Number(item.year)
          : undefined,
      image: item?.image,
      imageUrl: item?.imageUrl,
    };
  }

  private normalizePaged(input: any): VehiclePageData {
    const data = input?.data ?? input ?? {};
    const itemsRaw = Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data)
        ? data
        : [];

    const items = itemsRaw.map((item: any) => this.normalizeVehicle(item));

    return {
      items,
      totalCount: Number(data?.totalCount ?? items.length ?? 0),
      totalPages: Number(data?.totalPages ?? 1),
    };
  }

  private mapToApiPayload(
    data: VehicleCreateRequest,
    id?: string,
  ): VehicleCreateRequest | VehicleEditRequest {
    return {
      ...(id ? { id } : {}),
      name: data.name,
      plateNumber: data.plateNumber,
      brandCode: data.brandCode,
      vehicleTypeId: data.vehicleTypeId,
      vehicleFuelType: data.vehicleFuelType,
      unitType: data.unitType,
      vehicleMotorTypeId: data.vehicleMotorTypeId,
      color: data.color,
      model: data.model || undefined,
      mileage: data.mileage,
      year: data.year,
      imageUrl: data.imageUrl || undefined,
    };
  }

  private mapToFormData(data: VehicleCreateRequest, id?: string): FormData {
    const formData = new FormData();
    const payload = this.mapToApiPayload(data, id);

    Object.entries(payload).forEach(([key, rawValue]) => {
      if (rawValue === undefined || rawValue === null || key === "imageUrl") {
        return;
      }

      formData.append(key, String(rawValue));
    });

    return formData;
  }

  async getVehiclePaged(
    page = 1,
    globalSearch = "",
  ): Promise<VehicleListResult> {
    const endpoint = buildEndpoint("/vehicle", {
      pageNumber: page,
      pageSize: 10,
      sortBy: "createdAt",
      order: "desc",
      globalSearch,
    });

    const response = await apiService.get<any>(endpoint);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<any>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: this.normalizePaged(envelope.data ?? payload),
      };
    }

    return {
      success: true,
      data: this.normalizePaged(payload),
    };
  }

  async getByIdVehicle(
    id: string,
  ): Promise<{ success: boolean; message?: string; data?: VehicleGetRequest }> {
    const response = await apiService.get<any>(`/vehicle/${id}`);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<VehicleGetRequest>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: envelope.data ? this.normalizeVehicle(envelope.data) : undefined,
      };
    }

    return {
      success: true,
      data: this.normalizeVehicle(payload),
    };
  }

  async createVehicle(
    data: VehicleCreateRequest,
  ): Promise<{ success: boolean; message?: string; data?: VehicleGetRequest }> {
    const body = this.mapToFormData(data);
    const response = await apiService.postForm<any>("/vehicle", body);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<VehicleGetRequest>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: envelope.data ? this.normalizeVehicle(envelope.data) : undefined,
      };
    }

    return { success: true, data: this.normalizeVehicle(payload) };
  }

  async editVehicle(
    id: string,
    data: VehicleCreateRequest,
  ): Promise<{ success: boolean; message?: string; data?: VehicleGetRequest }> {
    const body = this.mapToFormData(data, id);
    const response = await apiService.putForm<any>(`/vehicle/${id}`, body);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<VehicleGetRequest>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: envelope.data ? this.normalizeVehicle(envelope.data) : undefined,
      };
    }

    return { success: true, data: this.normalizeVehicle(payload) };
  }

  async deleteVehicle(
    id: string,
  ): Promise<{ success: boolean; message?: string }> {
    const response = await apiService.delete<any>(`/vehicle/${id}`);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<null>;
      return { success: Boolean(envelope.success), message: envelope.message };
    }

    return { success: true };
  }

  async getAll(): Promise<{
    success: boolean;
    message?: string;
    data: LabelValueDto[];
  }> {
    const response = await apiService.get<any>("/vehicle/getall");
    const payload = response.data;

    const normalize = (raw: any): LabelValueDto[] => {
      const rows = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.items)
          ? raw.items
          : [];

      return rows
        .map((item: any) => {
          const value = item?.value ?? item?.id;
          const label = item?.label ?? item?.name;
          if (value === undefined || value === null) {
            return null;
          }
          return { value: String(value), label: String(label ?? value) };
        })
        .filter((item: LabelValueDto | null): item is LabelValueDto => Boolean(item));
    };

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<any>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: normalize(envelope.data),
      };
    }

    return { success: true, data: normalize(payload) };
  }

  async getVehicleDashboard(params: {
    vehicleId: string;
    yearFrom: number;
    yearTo: number;
    monthFrom: number;
    monthTo: number;
  }): Promise<{ success: boolean; message?: string; data?: VehicleDashboardData }> {
    const endpoint = buildEndpoint("/DashboardVehicle", {
      vehicleId: params.vehicleId,
      yearTo: params.yearTo,
      yearFrom: params.yearFrom,
      monthTo: params.monthTo,
      monthFrom: params.monthFrom,
    });

    const response = await apiService.get<any>(endpoint);
    const payload = response.data;

    const normalizeDashboard = (raw: any): VehicleDashboardData => ({
      vehicleName: String(raw?.vehicleName ?? ""),
      totalMaintenances: Number(raw?.totalMaintenances ?? 0),
      totalCostPart: Number(raw?.totalCostPart ?? 0),
      totalCostFuel: Number(raw?.totalCostFuel ?? 0),
      totalCostInsurance: Number(raw?.totalCostInsurance ?? 0),
      totalCostMaintenance: Number(raw?.totalCostMaintenance ?? 0),
      totalCostTaxes: Number(raw?.totalCostTaxes ?? 0),
      lastUpdate: raw?.lastUpdate ? String(raw.lastUpdate) : undefined,
    });

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<any>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: envelope.data ? normalizeDashboard(envelope.data) : undefined,
      };
    }

    return { success: true, data: normalizeDashboard(payload) };
  }
}

export const vehicleService = new VehicleService();
export default vehicleService;
