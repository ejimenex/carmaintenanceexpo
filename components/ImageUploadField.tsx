import React, { forwardRef, useImperativeHandle } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "@/app/files/FormControls";
import {
  UseProcessImageUploadOptions,
  useProcessImageUpload,
} from "@/hooks/useProcessImageUpload";
import { ApiResponse } from "@/services/apiFetch";
import { ImageUploadResponseDto } from "@/services/imageUploadService";

export type ImageUploadFieldHandle = {
  /** Uploads the picked-but-not-yet-sent image once the parent record has an id. */
  uploadPending: (
    externalId: string,
  ) => Promise<ApiResponse<ImageUploadResponseDto> | null>;
  hasPendingUpload: boolean;
};

type ImageUploadFieldProps = Omit<UseProcessImageUploadOptions, "onUploaded"> & {
  label: string;
  /** Existing remote image URL, e.g. when editing a record that already has one. */
  imageUrl?: string | null;
  helperText?: string;
  onUploaded?: (result: ImageUploadResponseDto) => void;
};

const ImageUploadField = forwardRef<ImageUploadFieldHandle, ImageUploadFieldProps>(
  function ImageUploadField(
    { label, processCode, externalId, bucketName, imageUrl, helperText, onUploaded },
    ref,
  ) {
    const {
      isBusy,
      previewUri,
      hasPendingUpload,
      pickFromLibrary,
      pickFromCamera,
      uploadPending,
    } = useProcessImageUpload({ processCode, externalId, bucketName, onUploaded });

    useImperativeHandle(
      ref,
      () => ({ uploadPending, hasPendingUpload }),
      [uploadPending, hasPendingUpload],
    );

    const displayUri = previewUri || imageUrl || null;

    return (
      <View style={styles.field}>
        <Text style={styles.label}>{label.toUpperCase()}</Text>

        <View style={styles.row}>
          <View style={styles.preview}>
            {displayUri ? (
              <Image source={{ uri: displayUri }} style={styles.previewImage} />
            ) : (
              <Ionicons name="image-outline" size={26} color={colors.inkFaint} />
            )}
            {isBusy ? (
              <View style={styles.previewOverlay}>
                <ActivityIndicator color="#fff" size="small" />
              </View>
            ) : null}
          </View>

          <View style={styles.actions}>
            <Pressable
              style={styles.actionBtn}
              onPress={() => void pickFromCamera()}
              disabled={isBusy}
            >
              <Ionicons name="camera-outline" size={16} color={colors.accent} />
              <Text style={styles.actionText}>Camara</Text>
            </Pressable>
            <Pressable
              style={styles.actionBtn}
              onPress={() => void pickFromLibrary()}
              disabled={isBusy}
            >
              <Ionicons name="images-outline" size={16} color={colors.accent} />
              <Text style={styles.actionText}>Galeria</Text>
            </Pressable>
          </View>
        </View>

        {helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
      </View>
    );
  },
);

export default ImageUploadField;

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.inkMuted,
    letterSpacing: 0.2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  preview: {
    width: 64,
    height: 64,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  previewOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(16, 32, 29, 0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  actions: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.accentSoftBorder,
    backgroundColor: colors.accentSoft,
    borderRadius: 12,
    paddingVertical: 10,
  },
  actionText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: "700",
  },
  helperText: {
    fontSize: 12,
    color: colors.inkFaint,
  },
});
