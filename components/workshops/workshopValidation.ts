import { WorkShopFormData } from "@/services/workshopService";

const PHONE_REGEX = /^[\+]?[0-9\s\-\(\)]{7,15}$/;

export function validateWorkshopForm(values: WorkShopFormData) {
  const errors: Partial<Record<keyof WorkShopFormData, string>> = {};

  if (!values.name.trim()) {
    errors.name = "Name is required";
  } else if (values.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }



  if (!values.worksShopTypeId.trim()) {
    errors.worksShopTypeId = "Workshop type is required";
  }

  return errors;
}

export function createEmptyWorkshopForm(): WorkShopFormData {
  return {
    name: "",
    address: "",
    phone: "",
    worksShopTypeId: "",
    tradeTypeId: "",
  };
}
