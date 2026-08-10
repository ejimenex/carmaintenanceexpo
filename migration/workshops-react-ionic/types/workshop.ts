export interface WorkShop {
  id: string;
  name: string;
  address: string;
  phone: string;
  worksShopTypeId?: string;
  worksShopTypeName?: string;
  tradeTypeId?: string;
  tradeTypeName?: string;
  lat?: number;
  lng?: number;
}

export interface WorkShopFormData {
  name: string;
  address: string;
  phone: string;
  worksShopTypeId: string;
  tradeTypeId?: string;
}

export interface WorkShopFilters {
  search?: string;
  name?: string;
  address?: string;
}

export interface WorkShopQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: "asc" | "desc";
  name?: string;
  address?: string;
}

export interface PagedWorkshopResponse {
  success: boolean;
  message?: string;
  data?: {
    items: WorkShop[];
    totalCount: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  errors?: string[];
  data?: T;
}

export interface Catalog {
  id: string;
  name: string;
}
