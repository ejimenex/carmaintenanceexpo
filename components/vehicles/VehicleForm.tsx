import {
  SectionCard,
  SectionLabel,
  SelectFieldRow,
  TextFieldRow,
} from "@/app/files/FormControlsV2";
import { colors } from "@/app/files/FormControls";
import { ImageUploadFieldHandle } from "@/components/ImageUploadField";
import VehiclePhotoHero from "@/components/vehicles/VehiclePhotoHero";
import { useI18n } from "@/contexts/I18nContext";
import {
  Catalog,
  VehicleCreateRequest,
} from "@/services/translatedModulesService";
import React, { RefObject, useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

type Props = {
  title: string;
  subtitle?: string;
  values: VehicleCreateRequest;
  errors: Partial<Record<keyof VehicleCreateRequest, string>>;
  brands: Catalog[];
  vehicleTypes: Catalog[];
  fuelTypes: Catalog[];
  motorTypes: Catalog[];
  colors: Catalog[];
  loading?: boolean;
  showActions?: boolean;
  submitLabel: string;
  /** Lets the parent trigger the pending photo upload once the vehicle is saved. */
  imageUploadRef?: RefObject<ImageUploadFieldHandle | null>;
  onChange: (
    field: keyof VehicleCreateRequest,
    value: string | number | undefined,
  ) => void;
  onSubmit: () => void;
  onCancel: () => void;
};

const UNIT_OF_MEASURE_OPTIONS: Catalog[] = [
  { id: "GL", name: "Galones", code: "GALONES" },
  { id: "LT", name: "Litros", code: "LITROS" },
];

export function VehicleForm({
  title,
  subtitle,
  values,
  errors,
  brands,
  vehicleTypes,
  fuelTypes,
  motorTypes,
  colors: colorCatalog,
  imageUploadRef,
  onChange,
}: Props) {
  const { t } = useI18n();

  const mapOptions = (items: Catalog[]) =>
    items.map((item) => ({
      label: item.name,
      value: String(item.id ?? item.code ?? ""),
    }));

  const brandOptions = useMemo(() => mapOptions(brands), [brands]);
  const vehicleTypeOptions = useMemo(
    () => mapOptions(vehicleTypes),
    [vehicleTypes],
  );
  const fuelTypeOptions = useMemo(() => mapOptions(fuelTypes), [fuelTypes]);
  const unitTypeOptions = useMemo(
    () => mapOptions(UNIT_OF_MEASURE_OPTIONS),
    [],
  );
  const motorTypeOptions = useMemo(() => mapOptions(motorTypes), [motorTypes]);
  const colorOptions = useMemo(() => mapOptions(colorCatalog), [colorCatalog]);

  const parseOptionalNumber = (raw: string): number | undefined => {
    if (!raw.trim()) {
      return undefined;
    }

    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : undefined;
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      <VehiclePhotoHero
        ref={imageUploadRef}
        processCode="VEH"
        imageUrl={values.imageUrl}
        onUploaded={(result) => onChange("imageUrl", result.imageUrl)}
      />

      <View style={styles.section}>
        <SectionLabel>{t("vehicles.details")}</SectionLabel>
        <SectionCard>
          <TextFieldRow
            label={t("vehicles.name")}
            required
            value={values.name}
            onChangeText={(v) => onChange("name", v)}
            placeholder={t("vehicles.namePlaceholder")}
            error={errors.name}
            autoCapitalize="words"
          />

          <TextFieldRow
            label={t("vehicles.plateNumber")}
            required
            value={values.plateNumber}
            onChangeText={(v) => onChange("plateNumber", v)}
            placeholder={t("vehicles.plateNumberPlaceholder")}
            error={errors.plateNumber}
            autoCapitalize="characters"
          />

          <TextFieldRow
            label={t("vehicles.model")}
            value={values.model || ""}
            onChangeText={(v) => onChange("model", v)}
            placeholder={t("vehicles.modelPlaceholder")}
            error={errors.model}
          />

          <TextFieldRow
            label={t("vehicles.year")}
            value={
              values.year !== undefined && values.year !== null
                ? String(values.year)
                : ""
            }
            onChangeText={(v) => onChange("year", parseOptionalNumber(v))}
            placeholder={t("vehicles.yearPlaceholder")}
            error={errors.year}
            keyboardType="number-pad"
          />

          <TextFieldRow
            label={t("vehicles.mileage")}
            suffix="km"
            value={
              values.mileage !== undefined && values.mileage !== null
                ? String(values.mileage)
                : ""
            }
            onChangeText={(v) => onChange("mileage", parseOptionalNumber(v))}
            placeholder={t("vehicles.mileagePlaceholder")}
            error={errors.mileage}
            keyboardType="number-pad"
            last
          />
        </SectionCard>
      </View>

      <View style={styles.section}>
        <SectionLabel>{t("vehicles.specifications")}</SectionLabel>
        <SectionCard>
          <SelectFieldRow
            label={t("vehicles.brand")}
            required
            value={values.brandCode}
            options={brandOptions}
            onChange={(v) => onChange("brandCode", v)}
            placeholder={t("vehicles.brand")}
            error={errors.brandCode}
            loading={brandOptions.length === 0}
          />

          <SelectFieldRow
            label={t("vehicles.vehicleType")}
            required
            value={values.vehicleTypeId}
            options={vehicleTypeOptions}
            onChange={(v) => onChange("vehicleTypeId", v)}
            placeholder={t("vehicles.vehicleType")}
            error={errors.vehicleTypeId}
            loading={vehicleTypeOptions.length === 0}
          />

          <SelectFieldRow
            label={t("vehicles.fuelType")}
            required
            value={values.vehicleFuelType}
            options={fuelTypeOptions}
            onChange={(v) => onChange("vehicleFuelType", v)}
            placeholder={t("vehicles.fuelType")}
            error={errors.vehicleFuelType}
            loading={fuelTypeOptions.length === 0}
          />

          <SelectFieldRow
            label={t("vehicles.unitType")}
            required
            value={values.unitType}
            options={unitTypeOptions}
            onChange={(v) => onChange("unitType", v)}
            placeholder={t("vehicles.unitType")}
            error={errors.unitType}
          />

          <SelectFieldRow
            label={t("vehicles.motorType")}
            required
            value={values.vehicleMotorTypeId}
            options={motorTypeOptions}
            onChange={(v) => onChange("vehicleMotorTypeId", v)}
            placeholder={t("vehicles.motorType")}
            error={errors.vehicleMotorTypeId}
            loading={motorTypeOptions.length === 0}
          />

          <SelectFieldRow
            label={t("vehicles.color")}
            required
            value={values.color}
            options={colorOptions}
            onChange={(v) => onChange("color", v)}
            placeholder={t("vehicles.color")}
            error={errors.color}
            loading={colorOptions.length === 0}
            last
          />
        </SectionCard>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13.5,
    color: colors.inkMuted,
  },
  section: {
    marginTop: 24,
  },
});
