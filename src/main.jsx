import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import EconomicPolicyDashboard from "./EconomicPolicyDashboard";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <EconomicPolicyDashboard />
  </StrictMode>
);
