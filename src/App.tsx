import { BrowserRouter, Route, Routes } from "react-router-dom";
import CompanyLayout from "@/layouts/CompanyLayout";
import Landing from "@/pages/Landing";
import ManufacturerDashboard from "@/pages/manufacturer/DashBoard";
import CreateBatch from "@/pages/manufacturer/createBatch";
import BatchDetails from "@/pages/manufacturer/batchDetails";
import DistributorDashboard from "@/pages/distributor/DashBoard";
import PharmacyDashboard from "@/pages/pharmacy/DashBoard";
import Sell from "@/pages/pharmacy/sell";
import RegulatorDashboard from "@/pages/regulator/Dashboard";
import Verify from "@/pages/consumer/Verify";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route element={<CompanyLayout key="manufacturer" role="manufacturer" />}>
          <Route path="/manufacturer" element={<ManufacturerDashboard />} />
          <Route path="/manufacturer/batches/new" element={<CreateBatch />} />
          <Route path="/manufacturer/batches/:id" element={<BatchDetails />} />
        </Route>

        <Route element={<CompanyLayout key="distributor" role="distributor" />}>
          <Route path="/distributor" element={<DistributorDashboard />} />
        </Route>

        <Route element={<CompanyLayout key="pharmacy" role="pharmacy" />}>
          <Route path="/pharmacy" element={<PharmacyDashboard />} />
          <Route path="/pharmacy/sell" element={<Sell />} />
        </Route>

        <Route element={<CompanyLayout key="regulator" role="regulator" />}>
          <Route path="/regulator" element={<RegulatorDashboard />} />
        </Route>

        {/* Consumer page: no company layout */}
        <Route path="/verify" element={<Verify />} />
      </Routes>
    </BrowserRouter>
  );
}