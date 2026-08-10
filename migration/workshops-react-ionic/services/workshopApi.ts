import {
    ApiResponse,
    Catalog,
    PagedWorkshopResponse,
    WorkShop,
    WorkShopFormData,
} from "../types/workshop";

// Replace these with your real HTTP client endpoints.
export interface WorkshopApi {
  getWorksShopPaged(
    page: number,
    search: string,
  ): Promise<PagedWorkshopResponse>;
  getByIdWorksShop(id: string): Promise<ApiResponse<WorkShop>>;
  createWorksShop(payload: WorkShopFormData): Promise<ApiResponse<WorkShop>>;
  editWorksShop(
    id: string,
    payload: WorkShopFormData & { id: string },
  ): Promise<ApiResponse<WorkShop>>;
  deleteWorksShop(id: string): Promise<ApiResponse<null>>;
  getworkShopType(): Promise<ApiResponse<Catalog[]>>;
  getTradeType(): Promise<ApiResponse<Catalog[]>>;
}

export const workshopApi: WorkshopApi = {
  async getWorksShopPaged() {
    throw new Error("Implement getWorksShopPaged with your backend client.");
  },
  async getByIdWorksShop() {
    throw new Error("Implement getByIdWorksShop with your backend client.");
  },
  async createWorksShop() {
    throw new Error("Implement createWorksShop with your backend client.");
  },
  async editWorksShop() {
    throw new Error("Implement editWorksShop with your backend client.");
  },
  async deleteWorksShop() {
    throw new Error("Implement deleteWorksShop with your backend client.");
  },
  async getworkShopType() {
    throw new Error("Implement getworkShopType with your backend client.");
  },
  async getTradeType() {
    throw new Error("Implement getTradeType with your backend client.");
  },
};
