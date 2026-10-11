import { Image, Platform } from "react-native";

import {
  ImageManipulator as RNImageManipulator,
  SaveFormat,
} from "expo-image-manipulator";

import { ApiResponse, apiService } from "./apiFetch";
import { buildEndpoint } from "./endpoints";

export interface ImageUploadResponseDto {
  imageUrl: string;
  fileName: string;
  fileSize: number;
}

export interface OptimizedImage {
  uri: string;
  width: number;
  height: number;
  fileName: string;
  mimeType: string;
}

export interface OptimizeImageOptions {
  /** Longest side, in pixels, that the optimized image is allowed to have. */
  maxDimension?: number;
  /** JPEG compression quality, 0 (smallest) to 1 (best quality). */
  quality?: number;
}

const DEFAULT_MAX_DIMENSION = 1600;
const DEFAULT_QUALITY = 0.7;
const UPLOAD_ENDPOINT = "/Image/upload";

function getImageSize(uri: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      (error) => reject(error),
    );
  });
}

function deriveFileName(uri: string): string {
  const lastSegment = uri.split("/").pop()?.split("?")[0];
  const hasImageExtension =
    lastSegment && /\.(jpe?g|png|heic|heif|webp)$/i.test(lastSegment);
  const base = hasImageExtension ? lastSegment! : `image-${Date.now()}.jpg`;
  return base.replace(/\.(heic|heif|png|webp)$/i, ".jpg");
}

/**
 * Builds the multipart file part. On web, FormData needs a real Blob/File -
 * the RN `{ uri, name, type }` shorthand only works on native.
 */
async function toUploadPart(image: {
  uri: string;
  fileName: string;
  mimeType: string;
}): Promise<Blob> {
  if (Platform.OS === "web") {
    const response = await fetch(image.uri);
    const blob = await response.blob();
    return new File([blob], image.fileName, {
      type: image.mimeType || blob.type,
    });
  }

  return {
    uri: image.uri,
    name: image.fileName,
    type: image.mimeType,
  } as unknown as Blob;
}

/**
 * Resizes (only shrinks, never upscales) and compresses an image so it uploads
 * quickly and stays small in storage. Reusable for any screen that picks an image.
 */
export async function optimizeImage(
  uri: string,
  options?: OptimizeImageOptions,
): Promise<OptimizedImage> {
  const maxDimension = options?.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const quality = options?.quality ?? DEFAULT_QUALITY;

  let targetWidth: number | undefined;
  let targetHeight: number | undefined;

  try {
    const { width, height } = await getImageSize(uri);
    const longestSide = Math.max(width, height);

    if (longestSide > maxDimension) {
      if (width >= height) {
        targetWidth = maxDimension;
      } else {
        targetHeight = maxDimension;
      }
    }
  } catch {
    // If the original size can't be read, cap the width as a safe default.
    targetWidth = maxDimension;
  }

  const context = RNImageManipulator.manipulate(uri);
  if (targetWidth || targetHeight) {
    context.resize({ width: targetWidth, height: targetHeight });
  }

  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({
    compress: quality,
    format: SaveFormat.JPEG,
  });

  return {
    uri: saved.uri,
    width: saved.width,
    height: saved.height,
    fileName: deriveFileName(uri),
    mimeType: "image/jpeg",
  };
}

export interface UploadProcessImageParams {
  uri: string;
  fileName?: string;
  mimeType?: string;
  /** Process code the API relates the image to (e.g. "VEH" for vehicles). */
  processCode: string;
  /** GUID of the related record (e.g. the vehicle id). */
  externalId: string;
  bucketName?: string;
  /** Set to false when the image was already optimized upstream. Defaults to true. */
  optimize?: boolean;
  optimizeOptions?: OptimizeImageOptions;
}

/**
 * Generic upload for any "process image" (vehicles, workshops, maintenances, ...).
 * The API relates the file to a record via the Process / ExternalId headers,
 * not via the multipart body.
 */
export async function uploadProcessImage(
  params: UploadProcessImageParams,
): Promise<ApiResponse<ImageUploadResponseDto>> {
  const shouldOptimize = params.optimize ?? true;

  const image = shouldOptimize
    ? await optimizeImage(params.uri, params.optimizeOptions)
    : {
        uri: params.uri,
        fileName: params.fileName ?? deriveFileName(params.uri),
        mimeType: params.mimeType ?? "image/jpeg",
      };

  const filePart = await toUploadPart({
    uri: image.uri,
    fileName: params.fileName ?? image.fileName,
    mimeType: params.mimeType ?? image.mimeType,
  });

  const formData = new FormData();
  formData.append("file", filePart, params.fileName ?? image.fileName);

  const endpoint = buildEndpoint(
    UPLOAD_ENDPOINT,
    params.bucketName ? { bucketName: params.bucketName } : undefined,
  );

  return apiService.postForm<ImageUploadResponseDto>(endpoint, formData, {
    processName: params.processCode,
    externalId: params.externalId,
  });
}
