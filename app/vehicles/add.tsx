import AppFooterComponent from "@/components/AppFooterComponent";
import { ImageUploadFieldHandle } from "@/components/ImageUploadField";
import { VehicleForm } from "@/components/vehicles/VehicleForm";
import { formScreenStyles as s } from "@/app/files/FormScreenStyles";
import { useI18n } from "@/contexts/I18nContext";
import {
  createEmptyVehicleForm,
  validateVehicleForm,
} from "@/components/vehicles/vehicleValidation";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import {
  Catalog,
  translatedCatalogModuleService,
} from "@/services/translatedModulesService";
import { vehicleService, VehicleCreateRequest } from "@/services/vehicleService";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { SafeAreaView } from "react-native";

export default function AddVehicleScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const imageUploadRef = useRef<ImageUploadFieldHandle>(null);
  const [values, setValues] = useState<VehicleCreateRequest>(
    createEmptyVehicleForm(),
  );
  const [loading, setLoading] = useState(false);
  const [brands, setBrands] = useState<Catalog[]>([]);
  const [vehicleTypes, setVehicleTypes] = useState<Catalog[]>([]);
  const [fuelTypes, setFuelTypes] = useState<Catalog[]>([]);
  const [motorTypes, setMotorTypes] = useState<Catalog[]>([]);
  const [colors, setColors] = useState<Catalog[]>([]);

  const errors = useMemo(() => validateVehicleForm(values), [values]);

  useEffect(() => {
    void loadCatalogs();
  }, []);

  async function loadCatalogs() {
    try {
      const [brandsRes, vehicleTypesRes, fuelTypesRes, motorTypesRes, colorsRes] =
        await Promise.all([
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

  async function onSubmit() {
    if (Object.keys(errors).length > 0) {
      showErrorAlert("Validation", "Please fix the form fields");
      return;
    }

    setLoading(true);
    try {
      const response = await vehicleService.createVehicle(values);
      if (response.success) {
        const newVehicleId = response.data?.id;
        if (newVehicleId && imageUploadRef.current?.hasPendingUpload) {
          await imageUploadRef.current.uploadPending(newVehicleId);
        }

        showSuccessAlert("Success", "Vehicle created successfully");
        router.replace("/vehicles" as never);
      } else {
        showErrorAlert("Error", response.message ?? "Could not create vehicle");
      }
    } catch {
      showErrorAlert("Error", "Could not create vehicle");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.screen}>
      <VehicleForm
        title={t("vehicles.newTitle")}
        subtitle={t("vehicles.registerSubtitle")}
        values={values}
        errors={errors}
        brands={brands}
        vehicleTypes={vehicleTypes}
        fuelTypes={fuelTypes}
        motorTypes={motorTypes}
        colors={colors}
        loading={loading}
        showActions={false}
        submitLabel={t("vehicles.save")}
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
