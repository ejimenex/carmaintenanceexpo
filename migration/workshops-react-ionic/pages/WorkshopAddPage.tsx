import {
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonPage,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTitle,
    IonToolbar,
} from "@ionic/react";
import { constructOutline } from "ionicons/icons";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useHistory } from "react-router-dom";
import { workshopApi } from "../services/workshopApi";
import {
    emptyWorkshopForm,
    hasFormErrors,
    validateWorkshopForm,
} from "../services/workshopForm";
import { Catalog, WorkShopFormData } from "../types/workshop";

export default function WorkshopAddPage() {
  const history = useHistory();
  const [formData, setFormData] = useState<WorkShopFormData>(emptyWorkshopForm);
  const [loading, setLoading] = useState(false);
  const [workShopTypes, setWorkShopTypes] = useState<Catalog[]>([]);

  const errors = useMemo(() => validateWorkshopForm(formData), [formData]);

  useEffect(() => {
    void loadWorkShopTypes();
  }, []);

  async function loadWorkShopTypes() {
    try {
      const response = await workshopApi.getworkShopType();
      if (response.success && response.data) {
        setWorkShopTypes(response.data);
      }
    } catch {
      // Optional: connect to your toast/alert utility.
    }
  }

  async function saveWorkshop(e: FormEvent) {
    e.preventDefault();
    if (hasFormErrors(errors)) return;

    setLoading(true);
    try {
      const response = await workshopApi.createWorksShop(formData);
      if (response.success) {
        history.push("/workshops/list");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/workshops/list" />
          </IonButtons>
          <IonTitle>
            <IonIcon icon={constructOutline} style={{ marginRight: 8 }} />
            Add workshop
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <form onSubmit={saveWorkshop}>
          <IonList>
            <IonItem>
              <IonLabel position="stacked">Name</IonLabel>
              <IonInput
                value={formData.name}
                onIonInput={(e) =>
                  setFormData((p) => ({ ...p, name: e.detail.value ?? "" }))
                }
              />
            </IonItem>
            {errors.name && <p>{errors.name}</p>}

            <IonItem>
              <IonLabel position="stacked">Workshop type</IonLabel>
              <IonSelect
                value={formData.worksShopTypeId}
                placeholder="Select workshop type"
                onIonChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    worksShopTypeId: e.detail.value,
                  }))
                }
              >
                {workShopTypes.map((type) => (
                  <IonSelectOption key={type.id} value={type.id}>
                    {type.name}
                  </IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>
            {errors.worksShopTypeId && <p>{errors.worksShopTypeId}</p>}

            <IonItem>
              <IonLabel position="stacked">Address</IonLabel>
              <IonInput
                value={formData.address}
                onIonInput={(e) =>
                  setFormData((p) => ({ ...p, address: e.detail.value ?? "" }))
                }
              />
            </IonItem>
            {errors.address && <p>{errors.address}</p>}

            <IonItem>
              <IonLabel position="stacked">Phone</IonLabel>
              <IonInput
                type="tel"
                value={formData.phone}
                onIonInput={(e) =>
                  setFormData((p) => ({ ...p, phone: e.detail.value ?? "" }))
                }
              />
            </IonItem>
            {errors.phone && <p>{errors.phone}</p>}
          </IonList>

          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <IonButton
              expand="block"
              fill="outline"
              onClick={() => history.push("/workshops/list")}
            >
              Cancel
            </IonButton>
            <IonButton
              type="submit"
              expand="block"
              disabled={hasFormErrors(errors) || loading}
            >
              {loading ? <IonSpinner name="crescent" /> : "Save"}
            </IonButton>
          </div>
        </form>
      </IonContent>
    </IonPage>
  );
}
