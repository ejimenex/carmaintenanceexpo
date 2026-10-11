import AppFooterComponent from "@/components/AppFooterComponent";
import {
  createEmptyWorkshopForm,
  validateWorkshopForm,
} from "@/components/workshops/workshopValidation";
import { showErrorAlert, showSuccessAlert } from "@/services/appAlert";
import { WorkShopFormData, workshopService } from "@/services/workshopService";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  SectionCard,
  SectionLabel,
  SelectFieldRow,
  TextFieldRow,
} from "../files/FormControlsV2";
import { colors } from "../files/FormControls";

export default function AddWorkshopScreen() {
  const router = useRouter();
  const [values, setValues] = useState<WorkShopFormData>(
    createEmptyWorkshopForm(),
  );
  const [loading, setLoading] = useState(false);
  const [workshopTypes, setWorkshopTypes] = useState<
    { id: string; name: string }[]
  >([]);

  const errors = useMemo(() => validateWorkshopForm(values), [values]);
  const workshopTypeOptions = useMemo(
    () =>
      workshopTypes.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [workshopTypes],
  );

  useEffect(() => {
    void loadTypes();
  }, []);

  async function loadTypes() {
    try {
      const response = await workshopService.getworkShopType();
      if (response.success) {
        setWorkshopTypes(response.data);
      }
    } catch {
      showErrorAlert("Error", "Could not load workshop types");
    }
  }

  async function onSubmit() {
    if (Object.keys(errors).length > 0) {
      showErrorAlert("Validation", "Please fix the form fields");
      return;
    }

    setLoading(true);
    try {
      const response = await workshopService.createWorksShop(values);
      if (response.success) {
        showSuccessAlert("Success", "Workshop created successfully");
        router.replace("/workshops" as never);
      } else {
        showErrorAlert(
          "Error",
          response.message ?? "Could not create workshop",
        );
      }
    } catch {
      showErrorAlert("Error", "Could not create workshop");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>New Workshop</Text>
          <Text style={styles.subtitle}>Register a service location</Text>
        </View>

        <View style={styles.section}>
          <SectionLabel>Details</SectionLabel>
          <SectionCard>
            <TextFieldRow
              label="Name"
              required
              value={values.name}
              onChangeText={(v) => setValues((prev) => ({ ...prev, name: v }))}
              placeholder="Workshop name"
              error={errors.name}
              autoCapitalize="words"
            />

            <TextFieldRow
              label="Address"
              required
              value={values.address}
              onChangeText={(v) =>
                setValues((prev) => ({ ...prev, address: v }))
              }
              placeholder="Workshop address"
              error={errors.address}
            />

            <TextFieldRow
              label="Phone"
              required
              value={values.phone}
              onChangeText={(v) => setValues((prev) => ({ ...prev, phone: v }))}
              placeholder="+34 123 456 789"
              keyboardType="phone-pad"
              error={errors.phone}
              last
            />
          </SectionCard>
        </View>

        <View style={styles.section}>
          <SectionLabel>Workshop type</SectionLabel>
          <SectionCard>
            <SelectFieldRow
              label="Workshop type"
              required
              value={values.worksShopTypeId}
              options={workshopTypeOptions}
              onChange={(v) =>
                setValues((prev) => ({ ...prev, worksShopTypeId: v }))
              }
              placeholder="Select workshop type"
              error={errors.worksShopTypeId}
              loading={workshopTypes.length === 0 && !loading}
              last
            />
          </SectionCard>
        </View>
      </ScrollView>

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton
        saveButtonText="Save"
        saveButtonDisabled={Object.keys(errors).length > 0}
        saveButtonLoading={loading}
        customBackRoute="/workshops"
        onSave={() => void onSubmit()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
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
    marginBottom: 24,
  },
});
