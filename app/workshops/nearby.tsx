import AppFooterComponent from "@/components/AppFooterComponent";
import { workshopStyles as s } from "@/components/workshops/workshopStyles";
import { showErrorAlert, showInfoAlert } from "@/services/appAlert";
import * as Location from "expo-location";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  SafeAreaView,
  Text,
  View,
} from "react-native";

type NearbyWorkshop = {
  id: string;
  name: string;
  address: string;
  rating?: number;
  openNow?: boolean;
  latitude: number;
  longitude: number;
  distanceKm: number;
};

type PlacesResult = {
  place_id?: string;
  name?: string;
  vicinity?: string;
  rating?: number;
  opening_hours?: {
    open_now?: boolean;
  };
  geometry?: {
    location?: {
      lat?: number;
      lng?: number;
    };
  };
};

const GOOGLE_MAPS_API_KEY = "AIzaSyA9IDWn8hBIx0lF7japXPF2wKvuktCfXng";
const SEARCH_RADIUS_METERS = 5000;

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function haversineKm(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): number {
  const earthRadiusKm = 6371;
  const dLat = toRadians(toLat - fromLat);
  const dLng = toRadians(toLng - fromLng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(fromLat)) *
      Math.cos(toRadians(toLat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

export default function WorkshopsNearbyScreen() {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<NearbyWorkshop[]>([]);
  const [currentCoords, setCurrentCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const subtitle = useMemo(
    () => `${items.length} talleres encontrados cerca de ti`,
    [items.length],
  );

  const fetchNearbyWorkshops = useCallback(async () => {
    setLoading(true);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        showErrorAlert(
          "Ubicacion requerida",
          "Debes permitir el acceso a la ubicacion para ver talleres cercanos.",
        );
        setLoading(false);
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
      setCurrentCoords({ latitude, longitude });

      const endpoint =
        "https://maps.googleapis.com/maps/api/place/nearbysearch/json" +
        `?location=${latitude},${longitude}` +
        `&radius=${SEARCH_RADIUS_METERS}` +
        "&type=car_repair" +
        "&keyword=taller" +
        `&key=${GOOGLE_MAPS_API_KEY}`;

      const response = await fetch(endpoint);
      const payload = await response.json();

      const rows = Array.isArray(payload?.results)
        ? (payload.results as PlacesResult[])
        : [];

      const mapped = rows
        .map((row) => {
          const lat = Number(row.geometry?.location?.lat);
          const lng = Number(row.geometry?.location?.lng);
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
            return null;
          }

          const distanceKm = haversineKm(latitude, longitude, lat, lng);

          return {
            id: String(row.place_id ?? `${lat},${lng}`),
            name: String(row.name ?? "Taller"),
            address: String(row.vicinity ?? "Sin direccion"),
            rating: row.rating,
            openNow: row.opening_hours?.open_now,
            latitude: lat,
            longitude: lng,
            distanceKm,
          } as NearbyWorkshop;
        })
        .filter((entry): entry is NearbyWorkshop => Boolean(entry))
        .sort((a, b) => a.distanceKm - b.distanceKm);

      setItems(mapped);

      if (mapped.length === 0) {
        showInfoAlert(
          "Sin resultados",
          "No encontramos talleres cercanos para tu ubicacion actual.",
        );
      }
    } catch {
      showErrorAlert(
        "Error",
        "No se pudo obtener la ubicacion o consultar talleres cercanos.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const openDirections = async (item: NearbyWorkshop) => {
    const destination = `${item.latitude},${item.longitude}`;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
      return;
    }

    showErrorAlert("Error", "No se pudo abrir Google Maps.");
  };

  const renderItem = ({ item }: { item: NearbyWorkshop }) => (
    <View style={s.listItem}>
      <Text style={s.listTitle}>{item.name}</Text>
      <Text style={s.listMeta}>{item.address}</Text>
      <Text style={s.listMeta}>Distancia: {item.distanceKm.toFixed(2)} km</Text>
      <Text style={s.listMeta}>
        Estado: {item.openNow === undefined ? "Sin dato" : item.openNow ? "Abierto" : "Cerrado"}
      </Text>
      {item.rating ? <Text style={s.listMeta}>Rating: {item.rating.toFixed(1)}</Text> : null}

      <View style={s.listActions}>
        <Pressable onPress={() => void openDirections(item)}>
          <Text style={s.link}>Como llegar</Text>
        </Pressable>
      </View>
    </View>
  );

  const listHeader = (
    <>
      <View style={s.pageHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.pageTitle}>Comercios cerca de mi</Text>
          <Text style={s.pageSubtitle}>{subtitle}</Text>
        </View>
        <Pressable onPress={() => void fetchNearbyWorkshops()}>
          <Text style={s.textAction}>{loading ? "Buscando..." : "Buscar"}</Text>
        </Pressable>
      </View>

      {currentCoords ? (
        <Text style={[s.listMeta, { paddingHorizontal: 16, marginBottom: 8 }]}> 
          Mi ubicacion: {currentCoords.latitude.toFixed(5)}, {currentCoords.longitude.toFixed(5)}
        </Text>
      ) : null}
    </>
  );

  return (
    <SafeAreaView style={s.screen}>
      {loading && items.length === 0 ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={s.separator} />}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={
            <Text style={s.empty}>
              Pulsa Buscar para consultar talleres cerca de tu ubicacion.
            </Text>
          }
          contentContainerStyle={s.content}
        />
      )}

      <AppFooterComponent
        showBackButton
        showHomeButton
        showSaveButton={false}
        customBackRoute="/workshops"
      />
    </SafeAreaView>
  );
}
