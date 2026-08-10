import { ApiResponse, apiService } from "./apiFetch";
import { buildEndpoint } from "./endpoints";

export interface LegacyPagedParams {
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  order?: "asc" | "desc";
  globalSearch?: string;
}

type QueryParams = Record<string, string | number | boolean | undefined | null>;

function normalizeEndpoint(endpoint: string): string {
  if (!endpoint) {
    return "";
  }

  return endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
}

function joinPath(base: string, path?: string): string {
  if (!path) {
    return normalizeEndpoint(base);
  }

  const normalizedBase = normalizeEndpoint(base).replace(/\/$/, "");
  const normalizedPath = path.replace(/^\//, "");
  return `${normalizedBase}/${normalizedPath}`;
}

export class GenericModuleService<
  TGet,
  TCreate = TGet,
  TUpdate = Partial<TCreate>,
> {
  constructor(private readonly endpoint: string) {}

  listPaged(
    page = 1,
    globalSearch = "",
    extra?: Omit<LegacyPagedParams, "pageNumber" | "globalSearch">,
  ): Promise<ApiResponse<TGet[]>> {
    const query = {
      pageNumber: page,
      pageSize: 10,
      sortBy: "createdAt",
      order: "desc",
      globalSearch,
      ...extra,
    };

    return apiService.get<TGet[]>(buildEndpoint(normalizeEndpoint(this.endpoint), query));
  }

  list(query?: QueryParams): Promise<ApiResponse<TGet[]>> {
    return apiService.get<TGet[]>(buildEndpoint(normalizeEndpoint(this.endpoint), query));
  }

  listWithoutParams(): Promise<ApiResponse<TGet[]>> {
    return apiService.get<TGet[]>(normalizeEndpoint(this.endpoint));
  }

  getById(id: string): Promise<ApiResponse<TGet>> {
    return apiService.get<TGet>(joinPath(this.endpoint, id));
  }

  getByEndpoint(path: string, query?: QueryParams): Promise<ApiResponse<TGet[]>> {
    return apiService.get<TGet[]>(buildEndpoint(joinPath(this.endpoint, path), query));
  }

  getOneByEndpoint(path: string, query?: QueryParams): Promise<ApiResponse<TGet>> {
    return apiService.get<TGet>(buildEndpoint(joinPath(this.endpoint, path), query));
  }

  create(data: TCreate): Promise<ApiResponse<TCreate>> {
    return apiService.post<TCreate>(normalizeEndpoint(this.endpoint), data);
  }

  update(id: string, data: TUpdate): Promise<ApiResponse<TUpdate>> {
    return apiService.put<TUpdate>(joinPath(this.endpoint, id), data);
  }

  remove(id: string): Promise<ApiResponse<unknown>> {
    return apiService.delete(joinPath(this.endpoint, id));
  }
}
