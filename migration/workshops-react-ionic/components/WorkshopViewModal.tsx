import {
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonIcon,
    IonModal,
    IonTitle,
    IonToolbar,
} from "@ionic/react";
import {
    callOutline,
    close,
    construct,
    create,
    locationOutline,
    trash,
} from "ionicons/icons";
import { WorkShop } from "../types/workshop";

type Props = {
  isOpen: boolean;
  workshop: WorkShop | null;
  onDismiss: () => void;
  onEdit: (workshopId: string) => void;
  onDelete: (workshop: WorkShop) => void;
};

export function WorkshopViewModal({
  isOpen,
  workshop,
  onDismiss,
  onEdit,
  onDelete,
}: Props) {
  return (
    <IonModal isOpen={isOpen} onDidDismiss={onDismiss}>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Workshop</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onDismiss}>
              <IonIcon icon={close} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {workshop && (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 16,
              }}
            >
              <IonIcon icon={construct} style={{ fontSize: 28 }} />
              <h2 style={{ margin: 0 }}>{workshop.name}</h2>
            </div>

            <IonCard>
              <IonCardContent>
                <p>
                  <IonIcon icon={locationOutline} /> {workshop.address}
                </p>
                <p>
                  <IonIcon icon={callOutline} /> {workshop.phone}
                </p>
              </IonCardContent>
            </IonCard>

            <div style={{ display: "grid", gap: 10 }}>
              <IonButton
                fill="outline"
                onClick={() => workshop.id && onEdit(workshop.id)}
              >
                <IonIcon icon={create} slot="start" />
                Edit
              </IonButton>
              <IonButton color="danger" onClick={() => onDelete(workshop)}>
                <IonIcon icon={trash} slot="start" />
                Delete
              </IonButton>
            </div>
          </>
        )}
      </IonContent>
    </IonModal>
  );
}
