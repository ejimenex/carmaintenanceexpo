import { Redirect } from "expo-router";
import React from "react";

export default function FuelAddIndexScreen() {
  // The add fuel flow requires a vehicle id route param (/vehicles/fuel/add/[id]).
  return <Redirect href="/vehicles" />;
}
