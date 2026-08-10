import { Redirect, Route } from "react-router-dom";
import WorkshopAddPage from "../pages/WorkshopAddPage";
import WorkshopDetailPage from "../pages/WorkshopDetailPage";
import WorkshopEditPage from "../pages/WorkshopEditPage";
import WorkshopsListPage from "../pages/WorkshopsListPage";
import WorkshopsNearMePage from "../pages/WorkshopsNearMePage";

export function WorkshopsRoutes() {
  return (
    <>
      <Route exact path="/workshops">
        <Redirect to="/workshops/list" />
      </Route>
      <Route exact path="/workshops/list" component={WorkshopsListPage} />
      <Route exact path="/workshops/near-me" component={WorkshopsNearMePage} />
      <Route exact path="/workshops/add" component={WorkshopAddPage} />
      <Route exact path="/workshops/edit/:id" component={WorkshopEditPage} />
      <Route
        exact
        path="/workshops/detail/:id"
        component={WorkshopDetailPage}
      />
    </>
  );
}
