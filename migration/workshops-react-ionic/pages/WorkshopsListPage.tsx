import {
    IonAlert,
    IonAvatar,
    IonButton,
    IonButtons,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonPopover,
    IonSearchbar,
    IonSpinner,
    IonTitle,
    IonToolbar,
} from "@ionic/react";
import {
    add,
    arrowForward,
    business,
    call,
    construct,
    constructOutline,
    create,
    ellipsisVertical,
    eye,
    location,
    refresh,
    search,
    settings,
    trash,
} from "ionicons/icons";
import { useEffect, useMemo, useState } from "react";
import { useHistory } from "react-router-dom";
import { WorkshopViewModal } from "../components/WorkshopViewModal";
import { workshopApi } from "../services/workshopApi";
import { WorkShop } from "../types/workshop";

export default function WorkshopsListPage() {
  const history = useHistory();
  const [workshops, setWorkshops] = useState<WorkShop[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [workshopToDelete, setWorkshopToDelete] = useState<WorkShop | null>(
    null,
  );
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuEvent, setMenuEvent] = useState<Event | undefined>(undefined);
  const [selectedWorkshop, setSelectedWorkshop] = useState<WorkShop | null>(
    null,
  );

  const deleteAlertOpen = useMemo(() => !!workshopToDelete, [workshopToDelete]);

  useEffect(() => {
    void loadWorkshops(false, 1);
  }, []);

  async function loadWorkshops(isLoadMore = false, pageArg?: number) {
    const page = pageArg ?? (isLoadMore ? currentPage + 1 : 1);

    if (!isLoadMore) {
      setCurrentPage(1);
      setWorkshops([]);
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await workshopApi.getWorksShopPaged(page, globalSearch);
      if (response.success && response.data) {
        const newItems = response.data.items ?? [];
        setWorkshops((prev) =>
          isLoadMore ? [...prev, ...newItems] : newItems,
        );
        setTotalItems(response.data.totalCount ?? 0);
        const nextTotalPages = response.data.totalPages ?? 1;
        setTotalPages(nextTotalPages);
        setCurrentPage(page);
        setHasMoreData(page < nextTotalPages);
      } else {
        setErrorMessage(response.message ?? "Failed to load workshops");
      }
    } catch {
      setErrorMessage("Failed to load workshops");
    } finally {
      setLoading(false);
    }
  }

  async function deleteWorkshop() {
    if (!workshopToDelete?.id) return;

    setLoading(true);
    const id = workshopToDelete.id;
    try {
      const response = await workshopApi.deleteWorksShop(id);
      if (response.success) {
        setWorkshops((prev) => prev.filter((w) => w.id !== id));
        setTotalItems((prev) => Math.max(0, prev - 1));
      } else {
        setErrorMessage(response.message ?? "Failed to delete workshop");
      }
    } catch {
      setErrorMessage("Failed to delete workshop");
    } finally {
      setLoading(false);
      setWorkshopToDelete(null);
    }
  }

  return (
    <>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton menu="main-menu" />
          </IonButtons>
          <IonTitle>
            <IonIcon icon={construct} style={{ marginRight: 8 }} />
            Workshops
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <div className="ion-padding">
          <IonButton
            expand="block"
            onClick={() => history.push("/workshops/near-me")}
          >
            <IonIcon icon={location} slot="start" />
            Near me
            <IonIcon icon={arrowForward} slot="end" />
          </IonButton>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: 8,
              marginTop: 12,
            }}
          >
            <IonSearchbar
              value={globalSearch}
              placeholder="Search workshops"
              onIonInput={(e) => setGlobalSearch(e.detail.value ?? "")}
              onIonClear={() => setGlobalSearch("")}
            />
            <IonButton onClick={() => void loadWorkshops(false, 1)}>
              <IonIcon icon={search} />
            </IonButton>
          </div>

          {loading && workshops.length === 0 && (
            <div className="ion-text-center" style={{ padding: 24 }}>
              <IonSpinner />
            </div>
          )}

          {errorMessage && (
            <div style={{ marginTop: 12 }}>
              <p>{errorMessage}</p>
              <IonButton
                fill="outline"
                onClick={() => void loadWorkshops(false, 1)}
              >
                <IonIcon icon={refresh} slot="start" /> Retry
              </IonButton>
            </div>
          )}

          {!loading && workshops.length > 0 && (
            <>
              <h3>Total: {totalItems}</h3>
              <IonList>
                {workshops.map((workshop, index) => (
                  <IonItem key={workshop.id || String(index)}>
                    <div slot="start" style={{ marginRight: 8 }}>
                      {index + 1}
                    </div>
                    <IonAvatar slot="start">
                      <IonIcon
                        icon={constructOutline}
                        style={{ fontSize: 24 }}
                      />
                    </IonAvatar>
                    <IonLabel>
                      <h2>{workshop.name}</h2>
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
                    </IonLabel>

                    <IonButton
                      slot="end"
                      fill="clear"
                      onClick={(e) => {
                        setMenuEvent(e.nativeEvent);
                        setOpenMenuId((prev) =>
                          prev === workshop.id ? null : (workshop.id ?? null),
                        );
                      }}
                    >
                      <IonIcon icon={ellipsisVertical} />
                    </IonButton>

                    <IonPopover
                      isOpen={openMenuId === workshop.id}
                      event={menuEvent}
                      onDidDismiss={() => setOpenMenuId(null)}
                    >
                      <IonContent>
                        <IonList>
                          <IonItem
                            button
                            onClick={() => {
                              setSelectedWorkshop(workshop);
                              setOpenMenuId(null);
                            }}
                          >
                            <IonIcon icon={eye} slot="start" />
                            <IonLabel>View</IonLabel>
                          </IonItem>
                          <IonItem
                            button
                            onClick={() =>
                              history.push(`/workshops/edit/${workshop.id}`)
                            }
                          >
                            <IonIcon icon={create} slot="start" />
                            <IonLabel>Edit</IonLabel>
                          </IonItem>
                          <IonItem
                            button
                            onClick={() => setWorkshopToDelete(workshop)}
                          >
                            <IonIcon icon={trash} slot="start" color="danger" />
                            <IonLabel>Delete</IonLabel>
                          </IonItem>
                        </IonList>
                      </IonContent>
                    </IonPopover>
                  </IonItem>
                ))}
              </IonList>

              <IonInfiniteScroll
                disabled={!hasMoreData || loading}
                onIonInfinite={async (event) => {
                  await loadWorkshops(true);
                  event.target.complete();
                }}
              >
                <IonInfiniteScrollContent
                  loadingSpinner="bubbles"
                  loadingText="Loading more"
                />
              </IonInfiniteScroll>
            </>
          )}

          {!loading && !errorMessage && workshops.length === 0 && (
            <div className="ion-text-center" style={{ padding: 32 }}>
              <h3>No workshops found</h3>
              <IonButton onClick={() => history.push("/workshops/add")}>
                Create workshop
              </IonButton>
            </div>
          )}
        </div>

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => history.push("/workshops/add")}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>
      </IonContent>

      <WorkshopViewModal
        isOpen={!!selectedWorkshop}
        workshop={selectedWorkshop}
        onDismiss={() => setSelectedWorkshop(null)}
        onEdit={(id) => {
          setSelectedWorkshop(null);
          history.push(`/workshops/edit/${id}`);
        }}
        onDelete={(workshop) => {
          setSelectedWorkshop(null);
          setWorkshopToDelete(workshop);
        }}
      />

      <IonAlert
        isOpen={deleteAlertOpen}
        header="Delete workshop"
        message={`Are you sure you want to delete ${workshopToDelete?.name ?? "this workshop"}?`}
        buttons={[
          {
            text: "Cancel",
            role: "cancel",
            handler: () => setWorkshopToDelete(null),
          },
          {
            text: "Delete",
            role: "destructive",
            handler: () => void deleteWorkshop(),
          },
        ]}
        onDidDismiss={() => setWorkshopToDelete(null)}
      />
    </>
  );
}
