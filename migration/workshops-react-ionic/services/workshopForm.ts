import { WorkShopFormData } from "../types/workshop";

export type FormErrors = Partial<Record<keyof WorkShopFormData, string>>;

const PHONE_REGEX = /^[\+]?[0-9\s\-\(\)]{7,15}$/;

export const emptyWorkshopForm: WorkShopFormData = {
  name: "",
  address: "",
  phone: "",
  worksShopTypeId: "",
  tradeTypeId: "",
};

export function validateWorkshopForm(data: WorkShopFormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.name?.trim()) {
    errors.name = "Name is required";
  } else if (data.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  } else if (data.name.trim().length > 100) {
    errors.name = "Name must not exceed 100 characters";
  }

  if (!data.address?.trim()) {
    errors.address = "Address is required";
  } else if (data.address.trim().length < 5) {
    errors.address = "Address must be at least 5 characters";
  } else if (data.address.trim().length > 200) {
    errors.address = "Address must not exceed 200 characters";
  }

  if (!data.phone?.trim()) {
    errors.phone = "Phone is required";
  } else if (!PHONE_REGEX.test(data.phone.trim())) {
    errors.phone = "Phone format is invalid";
  }

  if (!data.worksShopTypeId?.trim()) {
    errors.worksShopTypeId = "Workshop type is required";
  }

  return errors;
}

export function hasFormErrors(errors: FormErrors): boolean {
  return Object.keys(errors).length > 0;
}
