import { CatalogItem, WorkShopFormData } from "@/services/workshopService";
import { useI18n } from "@/contexts/I18nContext";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { workshopStyles as s } from "./workshopStyles";

type Props = {
  title: string;
  subtitle?: string;
  values: WorkShopFormData;
  errors: Partial<Record<keyof WorkShopFormData, string>>;
  workshopTypes: CatalogItem[];
  loading?: boolean;
  showActions?: boolean;
  submitLabel: string;
  onChange: (field: keyof WorkShopFormData, value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
};

function FormField({
  label,
  error,
  children,
  isLast,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  isLast?: boolean;
}) {
  return (
    <View style={[s.field, isLast && s.fieldLast]}>
      <Text style={s.label}>{label}</Text>
      {children}
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

export function WorkshopForm({
  title,
  subtitle,
  values,
  errors,
  workshopTypes,
  loading,
  showActions = true,
  submitLabel,
  onChange,
  onSubmit,
  onCancel,
}: Props) {
  const { t } = useI18n();

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.content}
    >
      <View style={s.pageHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.pageTitle}>{title}</Text>
          {subtitle ? <Text style={s.pageSubtitle}>{subtitle}</Text> : null}
        </View>
      </View>

      <Text style={s.sectionLabel}>{t("workshops.details")}</Text>
      <View style={s.group}>
        <FormField label={t("workshops.name")} error={errors.name}>
          <TextInput
            value={values.name}
            onChangeText={(v) => onChange("name", v)}
            placeholder={t("workshops.workshopNamePlaceholder")}
            style={s.input}
            autoCapitalize="words"
          />
        </FormField>

        <FormField
          label={t("workshops.address")}
          error={errors.address}
        >
          <TextInput
            value={values.address}
            onChangeText={(v) => onChange("address", v)}
            placeholder={t("workshops.addressPlaceholder")}
            style={s.input}
          />
        </FormField>

        <FormField label={t("workshops.phone")} error={errors.phone} isLast>
          <TextInput
            value={values.phone}
            onChangeText={(v) => onChange("phone", v)}
            placeholder={t("workshops.phonePlaceholder")}
            keyboardType="phone-pad"
            style={s.input}
          />
        </FormField>
      </View>

      <Text style={s.sectionLabel}>{t("workshops.workshopType")}</Text>
      <View style={s.group}>
        <View style={[s.field, s.fieldLast]}>
          <View style={s.chipRow}>
            {workshopTypes.map((item) => {
              const selected = values.worksShopTypeId === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => onChange("worksShopTypeId", item.id)}
                  style={[s.chip, selected && s.chipSelected]}
                >
                  <Text style={[s.chipText, selected && s.chipTextSelected]}>
                    {item.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {errors.worksShopTypeId ? (
            <Text style={s.error}>{errors.worksShopTypeId}</Text>
          ) : null}
        </View>
      </View>

      {showActions ? (
        <View style={[s.pageHeader, { marginTop: 24 }]}>
          <Pressable onPress={onCancel} style={{ flex: 1 }}>
            <Text style={[s.textAction, { color: "#FF3B30" }]}>
              {t("common.cancel")}
            </Text>
          </Pressable>
          <Pressable onPress={onSubmit} disabled={loading}>
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={s.textAction}>{submitLabel}</Text>
            )}
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
}
