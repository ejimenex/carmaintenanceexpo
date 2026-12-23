import {
  createEmptyVehicleForm,
  validateVehicleForm,
  VehicleFormValues,
} from "@/components/vehicles/vehicleValidation";
import { apiService } from "@/services/apiFetch";
import { vehicleService } from "@/services/vehicleService";

// Se aísla la red: solo interesa qué envía el servicio y cómo interpreta la respuesta.
jest.mock("@/services/apiFetch", () => ({
  apiService: { postForm: jest.fn() },
}));

const postForm = apiService.postForm as jest.Mock;

const validVehicle = (): VehicleFormValues => ({
  ...createEmptyVehicleForm(),
  name: "Cobalt",
  plateNumber: "A092234",
  brandCode: "chevrolet",
  vehicleTypeId: "car",
  vehicleFuelType: "gasoline",
  unitType: "km",
  vehicleMotorTypeId: "v4",
  color: "red",
  model: "LT",
  mileage: 45230,
  year: 2018,
});

const sentFields = (): Record<string, string> => {
  const body = postForm.mock.calls[0][1] as FormData & {
    getParts?: () => { fieldName: string; string: string }[];
  };
  const fields: Record<string, string> = {};
  // Jest usa el FormData de Node (entries); React Native expone getParts().
  if (typeof body.getParts === "function") {
    body.getParts().forEach((part) => {
      fields[part.fieldName] = part.string;
    });
  } else {
    body.forEach((value, key) => {
      fields[key] = String(value);
    });
  }
  return fields;
};

describe("Registrar vehículo", () => {
  beforeEach(() => {
    postForm.mockReset();
  });

  describe("validación del formulario", () => {
    it("rechaza el formulario vacío con todos los campos obligatorios", () => {
      const errors = validateVehicleForm(createEmptyVehicleForm());

      expect(Object.keys(errors).sort()).toEqual(
        [
          "brandCode",
          "color",
          "name",
          "plateNumber",
          "unitType",
          "vehicleFuelType",
          "vehicleMotorTypeId",
          "vehicleTypeId",
        ].sort(),
      );
    });

    it("acepta un vehículo completo", () => {
      expect(validateVehicleForm(validVehicle())).toEqual({});
    });

    it("rechaza kilometraje negativo y año fuera de rango", () => {
      const errors = validateVehicleForm({
        ...validVehicle(),
        mileage: -1,
        year: 1800,
      });

      expect(errors.mileage).toBeDefined();
      expect(errors.year).toBeDefined();
    });

    it("rechaza nombre y placa con solo espacios", () => {
      const errors = validateVehicleForm({
        ...validVehicle(),
        name: "   ",
        plateNumber: "  ",
      });

      expect(errors.name).toBeDefined();
      expect(errors.plateNumber).toBeDefined();
    });
  });

  describe("vehicleService.createVehicle", () => {
    it("envía el vehículo como FormData a POST /vehicle y devuelve el creado", async () => {
      postForm.mockResolvedValue({
        success: true,
        data: {
          success: true,
          message: "Created",
          data: { id: 42, ...validVehicle(), brandName: "Chevrolet" },
        },
      });

      const result = await vehicleService.createVehicle(validVehicle());

      expect(postForm).toHaveBeenCalledTimes(1);
      expect(postForm.mock.calls[0][0]).toBe("/vehicle");
      expect(sentFields()).toMatchObject({
        name: "Cobalt",
        plateNumber: "A092234",
        brandCode: "chevrolet",
        vehicleTypeId: "car",
        vehicleFuelType: "gasoline",
        unitType: "km",
        vehicleMotorTypeId: "v4",
        color: "red",
        mileage: "45230",
        year: "2018",
      });

      expect(result.success).toBe(true);
      expect(result.message).toBe("Created");
      expect(result.data).toMatchObject({
        id: "42",
        name: "Cobalt",
        brand: "Chevrolet",
        mileage: 45230,
      });
    });

    it("no envía id, imageUrl ni campos opcionales vacíos", async () => {
      postForm.mockResolvedValue({ success: true, data: { id: "1" } });

      await vehicleService.createVehicle({
        ...validVehicle(),
        imageUrl: "https://example.com/car.png",
        mileage: undefined,
        year: undefined,
      });

      const fields = sentFields();
      expect(fields).not.toHaveProperty("id");
      expect(fields).not.toHaveProperty("imageUrl");
      expect(fields).not.toHaveProperty("mileage");
      expect(fields).not.toHaveProperty("year");
    });

    it("propaga el error cuando el backend rechaza el registro", async () => {
      postForm.mockResolvedValue({
        success: true,
        data: { success: false, message: "Plate number already exists" },
      });

      const result = await vehicleService.createVehicle(validVehicle());

      expect(result).toEqual({
        success: false,
        message: "Plate number already exists",
        data: undefined,
      });
    });

    it("acepta una respuesta sin sobre (el vehículo directo)", async () => {
      postForm.mockResolvedValue({
        success: true,
        data: { id: "abc", name: "Cobalt", plateNumber: "A092234" },
      });

      const result = await vehicleService.createVehicle(validVehicle());

      expect(result.success).toBe(true);
      expect(result.data?.id).toBe("abc");
    });
  });
});
