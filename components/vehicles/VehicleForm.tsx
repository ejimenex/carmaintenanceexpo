import {
  FormButton,
  FormInput,
  FormSelect,
} from "@/app/files/FormControls";
import { formScreenStyles as s } from "@/app/files/FormScreenStyles";
import { useI18n } from "@/contexts/I18nContext";
import {
  Catalog,
  VehicleCreateRequest,
} from "@/services/translatedModulesService";
import React, { useMemo } from "react";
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

const localStyles = StyleSheet.create({
  buttonRow: {
    flexDirection: "row",
    gap: 12,
  },
});

export function VehicleForm({
  title,
  subtitle,
  values,
  errors,
  brands,
  vehicleTypes,
  fuelTypes,
  motorTypes,
  colors,
  loading,
  showActions = true,
  submitLabel,
  onChange,
  onSubmit,
  onCancel,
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
  const colorOptions = useMemo(() => mapOptions(colors), [colors]);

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
      contentContainerStyle={s.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.pageHeader}>
        <Text style={s.eyebrow}>Vehicle</Text>
        <Text style={s.pageTitle}>{title}</Text>
        {subtitle ? <Text style={s.pageSubtitle}>{subtitle}</Text> : null}
      </View>

      <View style={s.section}>
        <View style={s.sectionHeaderRow}>
          <View style={s.sectionAccentBar} />
          <Text style={s.sectionLabel}>{t("vehicles.details")}</Text>
        </View>
        <View style={s.card}>
          <FormInput
            label={t("vehicles.name")}
            required
            value={values.name}
            onChangeText={(v) => onChange("name", v)}
            placeholder={t("vehicles.namePlaceholder")}
            error={errors.name}
            autoCapitalize="words"
          />

          <FormInput
            label={t("vehicles.plateNumber")}
            required
            value={values.plateNumber}
            onChangeText={(v) => onChange("plateNumber", v)}
            placeholder={t("vehicles.plateNumberPlaceholder")}
            error={errors.plateNumber}
            autoCapitalize="characters"
          />

          <FormInput
            label={t("vehicles.model")}
            value={values.model || ""}
            onChangeText={(v) => onChange("model", v)}
            placeholder={t("vehicles.modelPlaceholder")}
            error={errors.model}
          />

          <FormInput
            label={t("vehicles.year")}
            value={values.year !== undefined && values.year !== null ? String(values.year) : ""}
            onChangeText={(v) => onChange("year", parseOptionalNumber(v))}
            placeholder={t("vehicles.yearPlaceholder")}
            error={errors.year}
            keyboardType="number-pad"
          />

          <FormInput
            label={t("vehicles.mileage")}
            suffix="km"
            value={values.mileage !== undefined && values.mileage !== null ? String(values.mileage) : ""}
            onChangeText={(v) => onChange("mileage", parseOptionalNumber(v))}
            placeholder={t("vehicles.mileagePlaceholder")}
            error={errors.mileage}
            keyboardType="number-pad"
          />

          <FormInput
            label={t("vehicles.imageUrl")}
            value={values.imageUrl || ""}
            onChangeText={(v) => onChange("imageUrl", v)}
            placeholder={t("vehicles.imageUrlPlaceholder")}
            error={errors.imageUrl}
            autoCapitalize="none"
          />
        </View>
      </View>

      <View style={s.section}>
        <View style={s.sectionHeaderRow}>
          <View style={s.sectionAccentBar} />
          <Text style={s.sectionLabel}>Catalogs</Text>
        </View>
        <View style={s.card}>
          <FormSelect
            label={t("vehicles.brand")}
            required
            value={values.brandCode}
            options={brandOptions}
            onChange={(v) => onChange("brandCode", v)}
            placeholder={t("vehicles.brand")}
            error={errors.brandCode}
            loading={brandOptions.length === 0}
          />

          <FormSelect
            label={t("vehicles.vehicleType")}
            required
            value={values.vehicleTypeId}
            options={vehicleTypeOptions}
            onChange={(v) => onChange("vehicleTypeId", v)}
            placeholder={t("vehicles.vehicleType")}
            error={errors.vehicleTypeId}
            loading={vehicleTypeOptions.length === 0}
          />

          <FormSelect
            label={t("vehicles.fuelType")}
            required
            value={values.vehicleFuelType}
            options={fuelTypeOptions}
            onChange={(v) => onChange("vehicleFuelType", v)}
            placeholder={t("vehicles.fuelType")}
            error={errors.vehicleFuelType}
            loading={fuelTypeOptions.length === 0}
          />

          <FormSelect
            label={t("vehicles.unitType")}
            required
            value={values.unitType}
            options={unitTypeOptions}
            onChange={(v) => onChange("unitType", v)}
            placeholder={t("vehicles.unitType")}
            error={errors.unitType}
          />

          <FormSelect
            label={t("vehicles.motorType")}
            required
            value={values.vehicleMotorTypeId}
            options={motorTypeOptions}
            onChange={(v) => onChange("vehicleMotorTypeId", v)}
            placeholder={t("vehicles.motorType")}
            error={errors.vehicleMotorTypeId}
            loading={motorTypeOptions.length === 0}
          />

          <FormSelect
            label={t("vehicles.color")}
            required
            value={values.color}
            options={colorOptions}
            onChange={(v) => onChange("color", v)}
            placeholder={t("vehicles.color")}
            error={errors.color}
            loading={colorOptions.length === 0}
          />
        </View>
      </View>

      {showActions ? (
        <View style={[s.section, { marginTop: 4 }]}>
          <View style={localStyles.buttonRow}>
            <View style={{ flex: 1 }}>
              <FormButton
                label={t("common.cancel")}
                variant="outline"
                onPress={onCancel}
              />
            </View>
            <View style={{ flex: 1 }}>
              <FormButton
                label={submitLabel}
                variant="primary"
                onPress={onSubmit}
                loading={loading}
              />
            </View>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}
