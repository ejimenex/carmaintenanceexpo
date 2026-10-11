import { apiService } from "./apiFetch";
import { API_ENDPOINTS, buildEndpoint } from "./endpoints";

export type ExpenseDto = {
  id: string;
  note: string;
  cost: number;
  expenseTypeId: string;
  expenseTypeName?: string | null;
  rowDate: string;
};

export type ExpenseCreateInput = {
  note: string;
  cost: number;
  expenseTypeId: string;
  rowDate: string;
};

export type ExpensePageData = {
  items: ExpenseDto[];
  totalCount: number;
  totalPages: number;
};

type BackendEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  errors?: string[];
};

type ServiceResult<T> = {
  success: boolean;
  message?: string;
  errors?: string[];
  data?: T;
};

class ExpenseService {
  private buildErrorMessage(message?: string, errors?: string[]): string | undefined {
    if (message && message.trim().length > 0) {
      return message;
    }

    if (errors && errors.length > 0) {
      return errors.join(", ");
    }

    return undefined;
  }

  private normalizeExpense(input: any): ExpenseDto {
    return {
      id: String(input?.id ?? ""),
      note: String(input?.note ?? ""),
      cost: Number(input?.cost ?? 0),
      expenseTypeId: String(input?.expenseTypeId ?? ""),
      expenseTypeName: input?.expenseTypeName
        ? String(input.expenseTypeName)
        : null,
      rowDate: String(input?.rowDate ?? new Date().toISOString()),
    };
  }

  private extractSingleExpense(input: any): any {
    if (input && typeof input === "object") {
      if (Array.isArray(input.items)) {
        return input.items[0];
      }
      if (Array.isArray(input)) {
        return input[0];
      }
    }

    return input;
  }

  private normalizePaged(input: any): ExpensePageData {
    const payload = input?.data ?? input ?? {};
    const rawItems = Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload)
        ? payload
        : [];

    const items = rawItems.map((item: any) => this.normalizeExpense(item));
    const totalCount = Number(payload?.totalCount ?? items.length ?? 0);
    const totalPages = Number(payload?.totalPages ?? 1);

    return {
      items,
      totalCount,
      totalPages,
    };
  }

  async getPaged(
    page = 1,
    pageSize = 10,
    expenseTypeId?: string,
  ): Promise<ServiceResult<ExpensePageData>> {
    const endpoint = buildEndpoint(API_ENDPOINTS.EXPENSES.LIST, {
      pageNumber: page,
      pageSize,
      expenseTypeId,
    });

    const response = await apiService.get<any>(endpoint);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<any>;
      return {
        success: Boolean(envelope.success),
        message: this.buildErrorMessage(envelope.message, envelope.errors),
        errors: envelope.errors,
        data: this.normalizePaged(envelope.data ?? payload),
      };
    }

    return {
      success: true,
      data: this.normalizePaged(payload),
    };
  }

  async create(input: ExpenseCreateInput): Promise<{
    success: boolean;
    message?: string;
    errors?: string[];
    data?: ExpenseDto;
  }> {
    const response = await apiService.post<any>(API_ENDPOINTS.EXPENSES.CREATE, {
      id: "00000000-0000-0000-0000-000000000000",
      note: input.note,
      cost: input.cost,
      expenseTypeId: input.expenseTypeId,
      rowDate: input.rowDate,
    });

    const payload = response.data;
    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<any>;
      return {
        success: Boolean(envelope.success),
        message: this.buildErrorMessage(envelope.message, envelope.errors),
        errors: envelope.errors,
        data: envelope.data ? this.normalizeExpense(envelope.data) : undefined,
      };
    }

    return {
      success: true,
      data: payload ? this.normalizeExpense(payload) : undefined,
    };
  }

  async getById(id: string): Promise<{
    success: boolean;
    message?: string;
    errors?: string[];
    data?: ExpenseDto;
  }> {
    const response = await apiService.get<any>(`/expense/${id}`);
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<any>;
      const single = this.extractSingleExpense(envelope.data);
      return {
        success: Boolean(envelope.success),
        message: this.buildErrorMessage(envelope.message, envelope.errors),
        errors: envelope.errors,
        data: single ? this.normalizeExpense(single) : undefined,
      };
    }

    const single = this.extractSingleExpense(payload);
    return {
      success: true,
      data: single ? this.normalizeExpense(single) : undefined,
    };
  }

  async update(
    id: string,
    input: ExpenseCreateInput,
  ): Promise<{
    success: boolean;
    message?: string;
    errors?: string[];
    data?: ExpenseDto;
  }> {
    const response = await apiService.put<any>(
      API_ENDPOINTS.EXPENSES.UPDATE(id),
      {
        id,
        note: input.note,
        cost: input.cost,
        expenseTypeId: input.expenseTypeId,
        rowDate: input.rowDate,
      },
    );

    const payload = response.data;
    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<any>;
      return {
        success: Boolean(envelope.success),
        message: this.buildErrorMessage(envelope.message, envelope.errors),
        errors: envelope.errors,
        data: envelope.data ? this.normalizeExpense(envelope.data) : undefined,
      };
    }

    return {
      success: true,
      data: payload ? this.normalizeExpense(payload) : undefined,
    };
  }

  async delete(
    id: string,
  ): Promise<{ success: boolean; message?: string; errors?: string[] }> {
    const response = await apiService.delete<any>(
      API_ENDPOINTS.EXPENSES.DELETE(id),
    );
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<boolean>;
      return {
        success: Boolean(envelope.success),
        message: this.buildErrorMessage(envelope.message, envelope.errors),
        errors: envelope.errors,
      };
    }

    return { success: true };
  }
}

export const expenseService = new ExpenseService();
export default expenseService;
