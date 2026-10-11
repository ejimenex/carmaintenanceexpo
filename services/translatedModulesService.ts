import { ApiResponse, apiService } from "./apiFetch";
import { buildEndpoint } from "./endpoints";
import { GenericModuleService } from "./genericModuleService";

export interface LabelValueDto {
  label: string;
  value: string;
}

export interface WorkshopCreateRequest {
  name: string;
  address: string;
  phone: string;
  workshopTypeId: string;
  tradeTypeId: string;
}

export interface WorkshopEditRequest extends WorkshopCreateRequest {
  id: string;
}

export interface WorkshopGetRequest {
  id: string;
  name: string;
  address: string;
  phone: string;
  workshopTypeId: string;
  worksShopTypeName: string;
  tradeTypeName: string;
  tradeTypeId: string;
}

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

export interface ProcessHeaderModel {
  id?: string;
  name: string;
  vehicleId: string;
  processType: string;
  startDate?: Date | string | null;
  endDate?: Date | string | null;
  model?: string;
  note?: string | null;
  mileage?: number | null;
  tradeId: string;
}

export interface ProcessHeaderGetRequest {
  id: string;
  name: string;
  vehicleId: string;
  vehicleName: string;
  processType: string;
  processNumber: string;
  startDate?: Date;
  endDate?: Date;
  notes: string;
  tradeId: string;
  tradeName?: string;
  totalAmount?: number;
  createdDate?: Date;
}

export interface ProcessHeaderPagedData {
  items: ProcessHeaderGetRequest[];
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface MaintenanceDetail {
  id?: string;
  name: string;
  description?: string | null;
  diagnosis?: string | null;
  mileage: number;
  cost: number;
  labourCost?: number | null;
  technician?: string;
  Technician?: string;
  maintenanceTypeId: string;
  maintenanceTypeName?: string | null;
  statusName?: string | null;
  MaintenanceDetailId?: string;
  nextMaintenanceDate?: Date | string | null;
  processHeaderId: string;
  maintenanceParts: unknown[];
  basicMaintenances: string[];
}

export interface ProcessFuelDetail {
  processHeaderId: string;
  unitOfMeasureId: string;
  unitOfMeasureName: string;
  fuelType: string;
  fuelAmount: number;
  fuelPrice?: number;
  totalCost?: number;
  notes: string;
}

export interface ProcessInsuranceDetail {
  policyNumber: string;
  coverageStartDate?: Date | string | null;
  coverageEndDate?: Date | string | null;
  amount: number;
  InsuranceAmount: number | null;
  currency: string;
  processHeaderId: string;
  id?: string | null;
}

export interface ProcessTaxeDetail {
  processHeaderId: string;
  description: string;
  amount: number;
  currency: string;
  id?: string | null;
}

export interface MaintenancePartDto {
  id?: string;
  name: string;
  quantity: number;
  unitOfMeasure: string;
  cost: number;
  processHeaderId: string;
}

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
  fuelAmount: number;
  vehicleName: string;
  currency: string;
  notes: string;
  date: string;
}

export interface Catalog {
  id?: string;
  name: string;
  code: string;
  translateValue?: string;
}

export interface DashboardModel {
  totalMaintenances: number;
  totalCostPart: number;
  totalCostFuel: number;
  totalCostTaxes: number;
  totalCostInsurance: number;
  totalCostMaintenance: number;
  lastUpdate?: Date;
}

export interface LogUserActivityItem {
  id?: string;
  eventName: string;
  userId: string;
  description: string;
  icon?: string | null;
  createdAt: string;
}

export interface LogUserActivityPagedData {
  items: LogUserActivityItem[];
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export class TranslatedWorkshopModuleService extends GenericModuleService<
  WorkshopGetRequest,
  WorkshopCreateRequest,
  WorkshopEditRequest
> {
  constructor() {
    super("trade");
  }

  getAllLabelValue(): Promise<ApiResponse<LabelValueDto[]>> {
    return apiService.get<LabelValueDto[]>("/trade/getall");
  }
  getOnlyFuelStationLabelValue(): Promise<ApiResponse<LabelValueDto[]>> {
    return apiService.get<LabelValueDto[]>("/trade/getonlyfuelstation");
  }
}

export class TranslatedVehicleModuleService extends GenericModuleService<
  VehicleGetRequest,
  VehicleCreateRequest,
  VehicleEditRequest
> {
  constructor() {
    super("vehicle");
  }

  getAllLabelValue(): Promise<ApiResponse<LabelValueDto[]>> {
    return apiService.get<LabelValueDto[]>("/vehicle/getall");
  }
}

export class TranslatedProcessHeaderModuleService extends GenericModuleService<
  ProcessHeaderGetRequest,
  ProcessHeaderModel,
  ProcessHeaderModel
> {
  constructor() {
    super("processheader");
  }

  getByVehicle(
    vehicleId: string,
  ): Promise<ApiResponse<ProcessHeaderGetRequest[]>> {
    return apiService.get<ProcessHeaderGetRequest[]>(
      buildEndpoint("/processheader/getbyvehicle", { vehicle: vehicleId }),
    );
  }

  getPaged(
    pageNumber = 1,
    pageSize = 10,
    sortBy = "createdAt",
    order: "asc" | "desc" = "desc",
    globalSearch?: string,
  ): Promise<ApiResponse<ProcessHeaderPagedData>> {
    return apiService.get<ProcessHeaderPagedData>(
      buildEndpoint("/processheader", {
        pageNumber,
        pageSize,
        sortBy,
        order,
        globalSearch,
      }),
    );
  }
}

export class TranslatedMaintenanceDetailModuleService extends GenericModuleService<
  MaintenanceDetail,
  MaintenanceDetail,
  MaintenanceDetail
> {
  constructor() {
    super("MaintenanceDetail");
  }

  deleteById(id: string): Promise<ApiResponse<unknown>> {
    return apiService.delete(`/MaintenanceDetail/${id}`);
  }

  getByHeader(id: string): Promise<ApiResponse<MaintenanceDetail[]>> {
    return apiService.get<MaintenanceDetail[]>(
      `/MaintenanceDetail/GteByHeader/${id}`,
    );
  }
}

export class TranslatedProcessFuelDetailModuleService extends GenericModuleService<
  ProcessFuelDetail,
  ProcessFuelDetail,
  ProcessFuelDetail
> {
  constructor() {
    super("processDetailFuel");
  }

  getByHeader(id: string): Promise<ApiResponse<ProcessFuelDetail[]>> {
    return apiService.get<ProcessFuelDetail[]>(
      `/processDetailFuel/GteByHeader/${id}`,
    );
  }
}

export class TranslatedProcessInsuranceDetailModuleService extends GenericModuleService<
  ProcessInsuranceDetail,
  ProcessInsuranceDetail,
  ProcessInsuranceDetail
> {
  constructor() {
    super("processDetailInsurance");
  }

  getByHeader(id: string): Promise<ApiResponse<ProcessInsuranceDetail[]>> {
    return apiService.get<ProcessInsuranceDetail[]>(
      `/processDetailInsurance/GteByHeader/${id}`,
    );
  }
}

export class TranslatedProcessTaxeDetailModuleService extends GenericModuleService<
  ProcessTaxeDetail,
  ProcessTaxeDetail,
  ProcessTaxeDetail
> {
  constructor() {
    super("processTaxeDetail");
  }

  getByHeader(id: string): Promise<ApiResponse<ProcessTaxeDetail[]>> {
    return apiService.get<ProcessTaxeDetail[]>(
      `/processTaxeDetail/GteByHeader/${id}`,
    );
  }
}

export class TranslatedVehicleFuelModuleService extends GenericModuleService<
  VehicleFuelListRecord,
  VehicleFuelCreate,
  VehicleFuelCreate
> {
  constructor() {
    super("ProcessDetailFuel");
  }

  getByVehicleId(
    vehicleId: string,
  ): Promise<ApiResponse<VehicleFuelListRecord[]>> {
    return apiService.get<VehicleFuelListRecord[]>(
      `/ProcessDetailFuel/GetAll/${vehicleId}`,
    );
  }
}

export class TranslatedMaintenancePartModuleService {
  createRange(
    parts: MaintenancePartDto[],
  ): Promise<ApiResponse<MaintenancePartDto[]>> {
    return apiService.post<MaintenancePartDto[]>(
      "/MaintenancePart/createrange",
      parts,
    );
  }

  getByHeader(id: string): Promise<ApiResponse<MaintenancePartDto[]>> {
    return apiService.get<MaintenancePartDto[]>(
      `/MaintenancePart/GteByHeader/${id}`,
    );
  }

  deleteById(id: string): Promise<ApiResponse<unknown>> {
    return apiService.delete(`/MaintenancePart/${id}`);
  }
}

export class TranslatedCatalogModuleService {
  getWorkShopType() {
    return apiService.get<Catalog[]>("/workShopType");
  }

  getTradeType() {
    return apiService.get<Catalog[]>("/tradeType");
  }

  getBasicMaintenance() {
    return apiService.get<Catalog[]>("/basicMaintenance");
  }

  getVehicleMotorType() {
    return apiService.get<Catalog[]>("/vehicleMotorType");
  }

  getLanguage() {
    return apiService.get<Catalog[]>("/language");
  }

  getVehicleType() {
    return apiService.get<Catalog[]>("/vehicleType");
  }

  getVehicleFuelType() {
    return apiService.get<Catalog[]>("/fuelType");
  }

  getMaintenanceType() {
    return apiService.get<Catalog[]>("/maintenanceType");
  }

  getCountry() {
    return apiService.get<Catalog[]>("/AvalaibleCountry");
  }

  getCurrency() {
    return apiService.get<Catalog[]>("/currency");
  }

  getColor() {
    return apiService.get<Catalog[]>("/color");
  }

  getBrand() {
    return apiService.get<Catalog[]>("/brand");
  }

  getUnitOfMeasure() {
    return apiService.get<Catalog[]>("/unitOfMeasure");
  }
}

export class TranslatedDashboardModuleService {
  getDashboard(): Promise<ApiResponse<DashboardModel>> {
    return apiService.get<DashboardModel>("/Dashboard");
  }
}

export class TranslatedLogUserActivityModuleService {
  getPaged(
    pageNumber = 1,
    pageSize = 10,
    sortBy = "createdAt",
    order: "asc" | "desc" = "desc",
  ): Promise<ApiResponse<LogUserActivityPagedData>> {
    return apiService.get<LogUserActivityPagedData>(
      buildEndpoint("/LogUserActivity", {
        pageNumber,
        pageSize,
        sortBy,
        order,
      }),
    );
  }
}

export const translatedWorkshopModuleService =
  new TranslatedWorkshopModuleService();
export const translatedVehicleModuleService =
  new TranslatedVehicleModuleService();
export const translatedProcessHeaderModuleService =
  new TranslatedProcessHeaderModuleService();
export const translatedMaintenanceDetailModuleService =
  new TranslatedMaintenanceDetailModuleService();
export const translatedProcessFuelDetailModuleService =
  new TranslatedProcessFuelDetailModuleService();
export const translatedProcessInsuranceDetailModuleService =
  new TranslatedProcessInsuranceDetailModuleService();
export const translatedProcessTaxeDetailModuleService =
  new TranslatedProcessTaxeDetailModuleService();
export const translatedVehicleFuelModuleService =
  new TranslatedVehicleFuelModuleService();
export const translatedMaintenancePartModuleService =
  new TranslatedMaintenancePartModuleService();
export const translatedCatalogModuleService =
  new TranslatedCatalogModuleService();
export const translatedDashboardModuleService =
  new TranslatedDashboardModuleService();
export const translatedLogUserActivityModuleService =
  new TranslatedLogUserActivityModuleService();
