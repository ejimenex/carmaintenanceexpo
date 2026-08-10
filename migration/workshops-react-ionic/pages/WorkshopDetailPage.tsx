import {
    IonBackButton,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonPage,
    IonSpinner,
    IonTitle,
    IonToolbar,
} from "@ionic/react";
import { call, create, location, trash } from "ionicons/icons";
import { useEffect, useState } from "react";
import { useHistory, useParams } from "react-router-dom";
import { workshopApi } from "../services/workshopApi";
import { WorkShop } from "../types/workshop";

type RouteParams = { id: string };

export default function WorkshopDetailPage() {
  const history = useHistory();
  const { id } = useParams<RouteParams>();
  const [workShop, setWorkShop] = useState<WorkShop | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    void loadWorkShop();
  }, [id]);

  async function loadWorkShop() {
    setLoading(true);
    setErrorMessage("");
    try {
      const response = await workshopApi.getByIdWorksShop(id);
      if (response.success && response.data) {
        setWorkShop(response.data);
      } else {
        setErrorMessage(response.message ?? "Failed to load workshop");
      }
    } catch {
      setErrorMessage("An error occurred while loading the workshop");
    } finally {
      setLoading(false);
    }
  }

  async function deleteWorkShop() {
    setLoading(true);
    try {
      const response = await workshopApi.deleteWorksShop(id);
      if (response.success) {
        history.push("/workshops/list");
      } else {
        setErrorMessage(response.message ?? "Failed to delete workshop");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/workshops/list" />
          </IonButtons>
          <IonTitle>Workshop details</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => history.push(`/workshops/edit/${id}`)}>
              <IonIcon icon={create} />
            </IonButton>
            <IonButton color="danger" onClick={() => void deleteWorkShop()}>
              <IonIcon icon={trash} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        {loading && (
          <div className="ion-text-center">
            <IonSpinner name="crescent" />
            <p>Loading workshop...</p>
          </div>
        )}

        {!loading && workShop && (
          <>
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>{workShop.name}</IonCardTitle>
              </IonCardHeader>
              <IonCardContent />
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Contact Information</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonItem>
                  <IonIcon icon={location} slot="start" />
                  <IonLabel>
                    <h3>Address</h3>
                    <p>{workShop.address}</p>
                  </IonLabel>
                </IonItem>
                <IonItem>
                  <IonIcon icon={call} slot="start" />
                  <IonLabel>
                    <h3>Phone</h3>
                    <p>{workShop.phone}</p>
                  </IonLabel>
                </IonItem>
              </IonCardContent>
            </IonCard>
          </>
        )}

        {errorMessage && (
          <div>
            <p>{errorMessage}</p>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
}
