import { apiService } from "./apiFetch";

export interface VehicleFuelCreate {
  vehicleId: string;
  tradeId: string;
  notes: string;
  totalCost: number;
  mileage?: number | null;
  quantity?: number | null;
}

export interface VehicleFuelListRecord {
  id: string;
  fuelType: string;
  quantity: number;
  fuelAmount: number;
  vehicleName: string;
  currency: string;
  notes: string;
  date: string;
}

type BackendEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  errors?: string[];
};

class VehicleFuelService {
  private normalizeItem(item: any): VehicleFuelListRecord {
    return {
      id: String(item?.id ?? ""),
      fuelType: String(item?.fuelType ?? ""),
      quantity: Number(item?.quantity ?? item?.fuelAmount ?? 0),
      fuelAmount: Number(item?.fuelAmount ?? 0),
      vehicleName: String(item?.vehicleName ?? ""),
      currency: String(item?.currency ?? "$"),
      notes: String(item?.notes ?? ""),
      date: String(item?.date ?? item?.createdAt ?? ""),
    };
  }

  async createVehicleFuel(
    data: VehicleFuelCreate,
  ): Promise<{ success: boolean; message?: string; data?: VehicleFuelCreate }> {
    const response = await apiService.post<any>("/ProcessDetailFuel", data);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<VehicleFuelCreate>;
      return {
        success: Boolean(envelope.success),
        message: envelope.message,
        data: envelope.data,
      };
    }

    return { success: true, data: payload };
  }

  async getByVehicleId(
    vehicleId: string,
  ): Promise<{
    success: boolean;
    message?: string;
    data: VehicleFuelListRecord[];
  }> {
    const response = await apiService.get<any>(`/ProcessDetailFuel/GetAll/${vehicleId}`);
    const payload = response.data;

    const normalize = (raw: any): VehicleFuelListRecord[] => {
      const rows = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.items)
          ? raw.items
          : [];
      return rows.map((item: any) => this.normalizeItem(item));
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

  async deleteVehicleFuel(
    id: string,
  ): Promise<{ success: boolean; message?: string }> {
    const response = await apiService.delete<any>(`/ProcessDetailFuel/${id}`);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<null>;
      return { success: Boolean(envelope.success), message: envelope.message };
    }

    return { success: true };
  }
}

export const vehicleFuelService = new VehicleFuelService();
export default vehicleFuelService;
