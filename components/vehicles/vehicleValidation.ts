import { VehicleCreateRequest } from "@/services/translatedModulesService";

export type VehicleFormValues = VehicleCreateRequest;

export function createEmptyVehicleForm(): VehicleFormValues {
  return {
    name: "",
    plateNumber: "",
    brandCode: "",
    vehicleTypeId: "",
    vehicleFuelType: "",
    unitType: "",
    vehicleMotorTypeId: "",
    color: "",
    model: "",
    mileage: undefined,
    year: undefined,
    imageUrl: "",
  };
}

export function validateVehicleForm(values: VehicleFormValues) {
  const errors: Partial<Record<keyof VehicleFormValues, string>> = {};

  if (!values.name?.trim()) {
    errors.name = "Name is required";
  }

  if (!values.plateNumber?.trim()) {
    errors.plateNumber = "Plate number is required";
  }

  if (!values.brandCode) {
    errors.brandCode = "Brand is required";
  }

  if (!values.vehicleTypeId) {
    errors.vehicleTypeId = "Vehicle type is required";
  }

  if (!values.vehicleFuelType) {
    errors.vehicleFuelType = "Fuel type is required";
  }

  if (!values.unitType) {
    errors.unitType = "Unit of measure is required";
  }

  if (!values.vehicleMotorTypeId) {
    errors.vehicleMotorTypeId = "Motor type is required";
  }

  if (!values.color) {
    errors.color = "Color is required";
  }

  if (values.year !== undefined && values.year !== null) {
    const year = Number(values.year);
    const currentYear = new Date().getFullYear() + 1;
    if (!Number.isFinite(year) || year < 1900 || year > currentYear) {
      errors.year = `Year must be between 1900 and ${currentYear}`;
    }
  }

  if (values.mileage !== undefined && values.mileage !== null) {
    const mileage = Number(values.mileage);
    if (!Number.isFinite(mileage) || mileage < 0) {
      errors.mileage = "Mileage must be greater or equal to 0";
    }
  }

  return errors;
}
