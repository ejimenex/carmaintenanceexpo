import AppFooterComponent from "@/components/AppFooterComponent";
import { ImageUploadFieldHandle } from "@/components/ImageUploadField";
import { VehicleForm } from "@/components/vehicles/VehicleForm";
import { formScreenStyles as s } from "@/app/files/FormScreenStyles";
import {
  createEmptyVehicleForm,
  validateVehicleForm,
} from "@/components/vehicles/vehicleValidation";
import { useI18n } from "@/contexts/I18nContext";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import {
  Catalog,
  translatedCatalogModuleService,
} from "@/services/translatedModulesService";
import {
  VehicleCreateRequest,
  vehicleService,
} from "@/services/vehicleService";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, SafeAreaView } from "react-native";

export default function EditVehicleScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ id: string }>();
  const vehicleId = Array.isArray(params.id) ? params.id[0] : params.id;
  const imageUploadRef = useRef<ImageUploadFieldHandle>(null);

  const [values, setValues] = useState<VehicleCreateRequest>(
    createEmptyVehicleForm(),
  );
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [brands, setBrands] = useState<Catalog[]>([]);
  const [vehicleTypes, setVehicleTypes] = useState<Catalog[]>([]);
  const [fuelTypes, setFuelTypes] = useState<Catalog[]>([]);
  const [motorTypes, setMotorTypes] = useState<Catalog[]>([]);
  const [colors, setColors] = useState<Catalog[]>([]);

  const errors = useMemo(() => validateVehicleForm(values), [values]);

  useEffect(() => {
    if (!vehicleId) {
      return;
    }
    void bootstrap();
  }, [vehicleId]);

  async function bootstrap() {
    await Promise.all([loadCatalogs(), loadVehicle()]);
    setInitialLoading(false);
  }

  async function loadCatalogs() {
    try {
      const [
        brandsRes,
        vehicleTypesRes,
        fuelTypesRes,
        motorTypesRes,
        colorsRes,
      ] = await Promise.all([
        translatedCatalogModuleService.getBrand(),
        translatedCatalogModuleService.getVehicleType(),
        translatedCatalogModuleService.getVehicleFuelType(),
        translatedCatalogModuleService.getVehicleMotorType(),
        translatedCatalogModuleService.getColor(),
      ]);

      setBrands(brandsRes.data || []);
      setVehicleTypes(vehicleTypesRes.data || []);
      setFuelTypes(fuelTypesRes.data || []);
      setMotorTypes(motorTypesRes.data || []);
      setColors(colorsRes.data || []);
    } catch {
      showErrorAlert("Error", "Could not load vehicle catalogs");
    }
  }

  async function loadVehicle() {
    if (!vehicleId) {
      return;
    }

    try {
      const response = await vehicleService.getByIdVehicle(vehicleId);
      if (response.success && response.data) {
        setValues({
          name: response.data.name || "",
          plateNumber: response.data.plateNumber || "",
          brandCode: response.data.brandCode || "",
          vehicleTypeId: response.data.vehicleTypeId || "",
          vehicleFuelType: response.data.vehicleFuelType || "",
          unitType: response.data.unitType || "",
          vehicleMotorTypeId: response.data.vehicleMotorTypeId || "",
          model: response.data.model || "",
          mileage: response.data.mileage,
          year: response.data.year,
          color: response.data.color || "",
          imageUrl: response.data.imageUrl || "",
        });
      } else {
        showErrorAlert("Error", response.message ?? "Vehicle not found");
        router.replace("/vehicles" as never);
      }
    } catch {
      showErrorAlert("Error", "Could not load vehicle");
      router.replace("/vehicles" as never);
    }
  }

  async function onSubmit() {
    if (!vehicleId) {
      return;
    }

    if (Object.keys(errors).length > 0) {
      showErrorAlert("Validation", "Please fix the form fields");
      return;
    }

    setLoading(true);
    try {
      const response = await vehicleService.editVehicle(vehicleId, values);

      if (response.success) {
        if (imageUploadRef.current?.hasPendingUpload) {
          await imageUploadRef.current.uploadPending(vehicleId);
        }

        showSuccessAlert("Success", "Vehicle updated successfully");
        router.replace("/vehicles" as never);
      } else {
        showErrorAlert("Error", response.message ?? "Could not update vehicle");
      }
    } catch {
      showErrorAlert("Error", "Could not update vehicle");
    } finally {
      setLoading(false);
    }
  }

  if (initialLoading) {
    return (
      <SafeAreaView style={s.centered}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen}>
      <VehicleForm
        title={t("vehicles.editTitle")}
        subtitle={t("vehicles.updateSubtitle")}
        values={values}
        errors={errors}
        brands={brands}
        vehicleTypes={vehicleTypes}
        fuelTypes={fuelTypes}
        motorTypes={motorTypes}
        colors={colors}
        loading={loading}
        showActions={false}
        submitLabel={t("vehicles.update")}
        imageUploadRef={imageUploadRef}
        onChange={(field, value) =>
          setValues((prev) => ({ ...prev, [field]: value }))
        }
        onSubmit={() => void onSubmit()}
        onCancel={() => router.back()}
      />

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton
        saveButtonText={t("vehicles.save")}
        saveButtonDisabled={Object.keys(errors).length > 0}
        saveButtonLoading={loading}
        customBackRoute="/vehicles"
        onSave={() => void onSubmit()}
      />
    </SafeAreaView>
  );
}
