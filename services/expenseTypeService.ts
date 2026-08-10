import { apiService } from "./apiFetch";
import { API_ENDPOINTS } from "./endpoints";

export type ExpenseType = {
  id: string;
  name: string;
};

type BackendEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  errors?: string[];
};

class ExpenseTypeService {
  private buildErrorMessage(message?: string, errors?: string[]): string | undefined {
    if (message && message.trim().length > 0) {
      return message;
    }

    if (errors && errors.length > 0) {
      return errors.join(", ");
    }

    return undefined;
  }

  private normalizeItems(input: any): ExpenseType[] {
    const rawItems = Array.isArray(input)
      ? input
      : Array.isArray(input?.items)
        ? input.items
        : [];

    return rawItems
      .map((item: any) => {
        const id = item?.id;
        const name = item?.name;

        if (id === undefined || id === null || !name) {
          return null;
        }

        return {
          id: String(id),
          name: String(name),
        } as ExpenseType;
      })
      .filter((item: ExpenseType | null): item is ExpenseType => Boolean(item));
  }

  async getAllByUser(): Promise<{
    success: boolean;
    message?: string;
    errors?: string[];
    data: ExpenseType[];
  }> {
    const response = await apiService.get<any>(
      API_ENDPOINTS.EXPENSE_TYPES.LIST_BY_USER,
    );
    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<ExpenseType[]>;
      return {
        success: Boolean(envelope.success),
        message: this.buildErrorMessage(envelope.message, envelope.errors),
        errors: envelope.errors,
        data: this.normalizeItems(envelope.data),
      };
    }

    return {
      success: true,
      data: this.normalizeItems(payload),
    };
  }

  async create(name: string): Promise<{
    success: boolean;
    message?: string;
    errors?: string[];
    data?: ExpenseType;
  }> {
    const response = await apiService.post<any>(
      API_ENDPOINTS.EXPENSE_TYPES.CREATE,
      {
        name,
      },
    );

    const payload = response.data;

    if (payload && typeof payload === "object" && "success" in payload) {
      const envelope = payload as BackendEnvelope<ExpenseType>;
      const item = envelope.data;
      return {
        success: Boolean(envelope.success),
        message: this.buildErrorMessage(envelope.message, envelope.errors),
        errors: envelope.errors,
        data:
          item?.id !== undefined && item?.name
            ? { id: String(item.id), name: String(item.name) }
            : undefined,
      };
    }

    if (payload?.id !== undefined && payload?.name) {
      return {
        success: true,
        data: { id: String(payload.id), name: String(payload.name) },
      };
    }

    return { success: true };
  }
}

export const expenseTypeService = new ExpenseTypeService();
export default expenseTypeService;
