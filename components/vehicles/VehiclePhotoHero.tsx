import { Ionicons } from "@expo/vector-icons";
import React, { forwardRef, useImperativeHandle } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors } from "@/app/files/FormControls";
import { ImageUploadFieldHandle } from "@/components/ImageUploadField";
import {
  UseProcessImageUploadOptions,
  useProcessImageUpload,
} from "@/hooks/useProcessImageUpload";

type VehiclePhotoHeroProps = Omit<UseProcessImageUploadOptions, "onUploaded"> & {
  imageUrl?: string | null;
  onUploaded?: UseProcessImageUploadOptions["onUploaded"];
};

const AVATAR_SIZE = 132;

const VehiclePhotoHero = forwardRef<ImageUploadFieldHandle, VehiclePhotoHeroProps>(
  function VehiclePhotoHero(
    { processCode, externalId, bucketName, imageUrl, onUploaded },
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
      <View style={styles.wrap}>
        <View style={styles.avatarWrap}>
          <Pressable
            style={styles.avatar}
            onPress={() => void pickFromLibrary()}
            disabled={isBusy}
          >
            {displayUri ? (
              <Image source={{ uri: displayUri }} style={styles.avatarImage} />
            ) : (
              <Ionicons name="car-sport-outline" size={42} color={colors.inkFaint} />
            )}
            {isBusy ? (
              <View style={styles.overlay}>
                <ActivityIndicator color="#fff" />
              </View>
            ) : null}
          </Pressable>

          <Pressable
            style={styles.cameraBadge}
            onPress={() => void pickFromCamera()}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityLabel="Tomar foto"
          >
            <Ionicons name="camera" size={16} color="#fff" />
          </Pressable>
        </View>

        <Text style={styles.hint}>
          Toca para {displayUri ? "cambiar" : "agregar"} la foto
        </Text>
      </View>
    );
  },
);

export default VehiclePhotoHero;

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    paddingTop: 4,
    paddingBottom: 20,
  },
  avatarWrap: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    position: "relative",
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: 32,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentSoftBorder,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(16, 32, 29, 0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.bg,
  },
  hint: {
    marginTop: 12,
    fontSize: 12,
    fontWeight: "600",
    color: colors.inkMuted,
  },
});
