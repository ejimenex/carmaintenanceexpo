import {
    IonBackButton,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonPage,
    IonSpinner,
    IonTitle,
    IonToolbar,
} from "@ionic/react";
import {
    business,
    call,
    close,
    construct,
    eye,
    list,
    location,
    locationOutline,
    navigate,
    refresh,
    search,
    settings,
} from "ionicons/icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { useHistory } from "react-router-dom";
import { workshopApi } from "../services/workshopApi";
import { WorkShop } from "../types/workshop";

declare global {
  interface Window {
    google?: any;
  }
}

const GOOGLE_MAPS_API_KEY = "REPLACE_WITH_YOUR_GOOGLE_API_KEY";

export default function WorkshopsNearMePage() {
  const history = useHistory();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<any>(null);
  const [workshops, setWorkshops] = useState<WorkShop[]>([]);
  const [nearbyWorkshops, setNearbyWorkshops] = useState<WorkShop[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchRadius] = useState(10);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedWorkshop, setSelectedWorkshop] = useState<WorkShop | null>(
    null,
  );

  const markerInstances = useRef<any[]>([]);

  useEffect(() => {
    void initializeMap();
    return () => {
      markerInstances.current.forEach((m) => m?.setMap?.(null));
    };
  }, []);

  const hasGoogle = useMemo(() => !!window.google?.maps, [map]);

  async function initializeMap() {
    setLoading(true);
    try {
      await loadGoogleMapsScript();
      const location = await getCurrentLocation();
      setCurrentLocation(location);

      if (mapContainerRef.current && window.google?.maps) {
        const newMap = new window.google.maps.Map(mapContainerRef.current, {
          center: location,
          zoom: 13,
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
        });
        setMap(newMap);

        new window.google.maps.Marker({
          position: location,
          map: newMap,
          title: "Your location",
          icon: {
            url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
          },
        });
      }

      await loadNearbyWorkshops(location);
    } catch {
      setErrorMessage("Unable to load map");
    } finally {
      setLoading(false);
    }
  }

  function loadGoogleMapsScript(): Promise<void> {
    if (window.google?.maps) return Promise.resolve();

    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () =>
        reject(new Error("Google Maps script failed to load"));
      document.head.appendChild(script);
    });
  }

  async function getCurrentLocation(): Promise<{ lat: number; lng: number }> {
    if (!navigator.geolocation) {
      return { lat: 10.4806, lng: -66.9036 };
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => resolve({ lat: 10.4806, lng: -66.9036 }),
        { enableHighAccuracy: true, timeout: 10000 },
      );
    });
  }

  async function loadNearbyWorkshops(location: { lat: number; lng: number }) {
    try {
      const response = await workshopApi.getWorksShopPaged(1, "");
      if (!response.success || !response.data?.items) {
        setErrorMessage(response.message ?? "Error loading workshops");
        return;
      }

      const withCoordinates = response.data.items.map((item, index) => {
        const seed = index + 1;
        return {
          ...item,
          lat: item.lat ?? location.lat + seed * 0.01,
          lng: item.lng ?? location.lng + seed * 0.01,
        };
      });

      setWorkshops(withCoordinates);
      const filtered = withCoordinates.filter((w) => {
        if (w.lat == null || w.lng == null) return false;
        return (
          calculateDistance(location.lat, location.lng, w.lat, w.lng) <=
          searchRadius
        );
      });
      setNearbyWorkshops(filtered);
      renderMarkers(filtered);
    } catch {
      setErrorMessage("Error loading workshops");
    }
  }

  function renderMarkers(listItems: WorkShop[]) {
    markerInstances.current.forEach((m) => m?.setMap?.(null));
    markerInstances.current = [];

    if (!map || !window.google?.maps) return;

    listItems.forEach((workshop) => {
      if (workshop.lat == null || workshop.lng == null) return;
      const marker = new window.google.maps.Marker({
        position: { lat: workshop.lat, lng: workshop.lng },
        map,
        title: workshop.name,
      });
      marker.addListener("click", () => setSelectedWorkshop(workshop));
      markerInstances.current.push(marker);
    });
  }

  function calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function getDistanceToWorkshop(workshop: WorkShop): string {
    if (!currentLocation || workshop.lat == null || workshop.lng == null)
      return "N/A";
    const distance = calculateDistance(
      currentLocation.lat,
      currentLocation.lng,
      workshop.lat,
      workshop.lng,
    );
    return `${distance.toFixed(1)} km`;
  }

  function callWorkshop(phone: string) {
    window.open(`tel:${phone}`, "_self");
  }

  function getDirections(workshop: WorkShop) {
    if (!currentLocation || workshop.lat == null || workshop.lng == null)
      return;
    const url = `https://www.google.com/maps/dir/?api=1&origin=${currentLocation.lat},${currentLocation.lng}&destination=${workshop.lat},${workshop.lng}`;
    window.open(url, "_blank");
  }

  async function refreshMap() {
    await initializeMap();
  }

  return (
    <IonPage>
      <IonHeader className="uniform-header">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/workshops/list" />
          </IonButtons>
          <IonTitle>
            <IonIcon icon={location} style={{ marginRight: 8 }} />
            Workshops near me
          </IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => void refreshMap()} disabled={loading}>
              <IonIcon icon={refresh} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        {loading && (
          <div className="ion-text-center" style={{ padding: 24 }}>
            <IonSpinner name="crescent" />
          </div>
        )}

        {errorMessage && <p style={{ padding: 12 }}>{errorMessage}</p>}

        <div className="ion-padding">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <IonIcon icon={search} />
            <IonInput
              value={searchQuery}
              placeholder="Search place"
              onIonInput={(e) => setSearchQuery(e.detail.value ?? "")}
            />
          </div>

          <div
            ref={mapContainerRef}
            style={{
              width: "100%",
              height: 380,
              borderRadius: 12,
              background: "#eef2f7",
              marginBottom: 16,
            }}
          />

          {hasGoogle && nearbyWorkshops.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <IonIcon icon={locationOutline} /> Found {nearbyWorkshops.length}{" "}
              workshops
            </div>
          )}

          {nearbyWorkshops.length > 0 && (
            <div>
              <h3>
                <IonIcon icon={list} style={{ marginRight: 8 }} />
                Nearby list
              </h3>
              {nearbyWorkshops.map((workshop) => (
                <IonCard
                  key={workshop.id}
                  onClick={() => setSelectedWorkshop(workshop)}
                >
                  <IonCardHeader>
                    <IonCardTitle>
                      <IonIcon icon={construct} style={{ marginRight: 8 }} />
                      {workshop.name}
                    </IonCardTitle>
                    <IonCardSubtitle>
                      <IonIcon icon={location} style={{ marginRight: 6 }} />
                      {getDistanceToWorkshop(workshop)}
                    </IonCardSubtitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <p>
                      <IonIcon icon={location} /> {workshop.address}
                    </p>
                    <p>
                      <IonIcon icon={call} /> {workshop.phone}
                    </p>
                    <p>
                      <IonIcon icon={settings} /> {workshop.worksShopTypeName}
                    </p>
                    <p>
                      <IonIcon icon={business} /> {workshop.tradeTypeName}
                    </p>
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        marginTop: 10,
                      }}
                    >
                      <IonButton
                        fill="outline"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          callWorkshop(workshop.phone);
                        }}
                      >
                        <IonIcon icon={call} slot="start" />
                        Call
                      </IonButton>
                      <IonButton
                        fill="outline"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          getDirections(workshop);
                        }}
                      >
                        <IonIcon icon={navigate} slot="start" />
                        Directions
                      </IonButton>
                      <IonButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          history.push(`/workshops/detail/${workshop.id}`);
                        }}
                      >
                        <IonIcon icon={eye} slot="start" />
                        View
                      </IonButton>
                    </div>
                  </IonCardContent>
                </IonCard>
              ))}
            </div>
          )}
        </div>
      </IonContent>

      <IonModal
        isOpen={!!selectedWorkshop}
        onDidDismiss={() => setSelectedWorkshop(null)}
      >
        <IonHeader>
          <IonToolbar>
            <IonTitle>{selectedWorkshop?.name}</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={() => setSelectedWorkshop(null)}>
                <IonIcon icon={close} />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          {selectedWorkshop && (
            <IonList>
              <IonItem>
                <IonIcon icon={location} slot="start" />
                <IonLabel>{selectedWorkshop.address}</IonLabel>
              </IonItem>
              <IonItem>
                <IonIcon icon={call} slot="start" />
                <IonLabel>{selectedWorkshop.phone}</IonLabel>
              </IonItem>
              <IonItem>
                <IonIcon icon={settings} slot="start" />
                <IonLabel>{selectedWorkshop.worksShopTypeName}</IonLabel>
              </IonItem>
              <IonItem>
                <IonIcon icon={business} slot="start" />
                <IonLabel>{selectedWorkshop.tradeTypeName}</IonLabel>
              </IonItem>
              <IonItem>
                <IonIcon icon={navigate} slot="start" />
                <IonLabel>{getDistanceToWorkshop(selectedWorkshop)}</IonLabel>
              </IonItem>
            </IonList>
          )}
        </IonContent>
      </IonModal>
    </IonPage>
  );
}
