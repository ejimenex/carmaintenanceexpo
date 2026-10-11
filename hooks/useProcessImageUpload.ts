import { useCallback, useState } from "react";
import * as ImagePicker from "expo-image-picker";

import { showErrorAlert } from "@/services/appAlert";
import { ApiResponse } from "@/services/apiFetch";
import {
  ImageUploadResponseDto,
  optimizeImage,
  uploadProcessImage,
} from "@/services/imageUploadService";

export type ProcessImageUploadStatus =
  | "idle"
  | "picking"
  | "optimizing"
  | "uploading";

export interface UseProcessImageUploadOptions {
  /** Process code the API relates the image to (e.g. "VEH" for vehicles). */
  processCode: string;
  /**
   * GUID of the related record. Pass it when known (edit screens) to upload
   * right after picking. Leave it empty on "create" screens where the record
   * doesn't exist yet - the picked image is optimized and held until
   * `uploadPending(externalId)` is called once the record is saved.
   */
  externalId?: string | null;
  bucketName?: string;
  onUploaded?: (result: ImageUploadResponseDto) => void;
}

export function useProcessImageUpload(options: UseProcessImageUploadOptions) {
  const { processCode, externalId, bucketName, onUploaded } = options;

  const [status, setStatus] = useState<ProcessImageUploadStatus>("idle");
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [pendingUri, setPendingUri] = useState<string | null>(null);

  const isBusy = status !== "idle";

  const handlePicked = useCallback(
    async (result: ImagePicker.ImagePickerResult) => {
      if (result.canceled || !result.assets?.[0]) {
        setStatus("idle");
        return;
      }

      setStatus("optimizing");
      try {
        const optimized = await optimizeImage(result.assets[0].uri);
        setPreviewUri(optimized.uri);

        if (externalId) {
          setStatus("uploading");
          const response = await uploadProcessImage({
            uri: optimized.uri,
            fileName: optimized.fileName,
            mimeType: optimized.mimeType,
            processCode,
            externalId,
            bucketName,
            optimize: false,
          });

          if (response.success && response.data) {
            onUploaded?.(response.data);
          } else {
            showErrorAlert(
              "Error",
              response.message ?? "No se pudo subir la imagen",
            );
          }
        } else {
          setPendingUri(optimized.uri);
        }
      } catch {
        showErrorAlert("Error", "No se pudo procesar la imagen");
      } finally {
        setStatus("idle");
      }
    },
    [processCode, externalId, bucketName, onUploaded],
  );

  const pickFromLibrary = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showErrorAlert(
        "Permiso requerido",
        "Necesitamos acceso a tus fotos para continuar",
      );
      return;
    }

    setStatus("picking");
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });
    await handlePicked(result);
  }, [handlePicked]);

  const pickFromCamera = useCallback(async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showErrorAlert(
        "Permiso requerido",
        "Necesitamos acceso a tu camara para continuar",
      );
      return;
    }

    setStatus("picking");
    const result = await ImagePicker.launchCameraAsync({ quality: 1 });
    await handlePicked(result);
  }, [handlePicked]);

  const uploadPending = useCallback(
    async (
      targetExternalId: string,
    ): Promise<ApiResponse<ImageUploadResponseDto> | null> => {
      if (!pendingUri) {
        return null;
      }

      setStatus("uploading");
      try {
        const response = await uploadProcessImage({
          uri: pendingUri,
          processCode,
          externalId: targetExternalId,
          bucketName,
          optimize: false,
        });

        if (response.success && response.data) {
          onUploaded?.(response.data);
          setPendingUri(null);
        } else {
          showErrorAlert(
            "Error",
            response.message ?? "No se pudo subir la imagen",
          );
        }

        return response;
      } catch {
        showErrorAlert("Error", "No se pudo subir la imagen");
        return null;
      } finally {
        setStatus("idle");
      }
    },
    [pendingUri, processCode, bucketName, onUploaded],
  );

  const reset = useCallback(() => {
    setPreviewUri(null);
    setPendingUri(null);
    setStatus("idle");
  }, []);

  return {
    status,
    isBusy,
    previewUri,
    hasPendingUpload: Boolean(pendingUri),
    pickFromLibrary,
    pickFromCamera,
    uploadPending,
    reset,
  };
}
