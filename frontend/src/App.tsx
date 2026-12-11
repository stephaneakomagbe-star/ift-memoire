import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Archives from "./pages/Archives";
import EventDetail from "./pages/EventDetail";
import Communities from "./pages/Communities";
import CommunityDetail from "./pages/CommunityDetail";
import Assistant from "./pages/Assistant";
import Login from "./pages/Login";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Studio from "./pages/admin/Studio";
import ManageEvents from "./pages/admin/ManageEvents";
import ManageCommunities from "./pages/admin/ManageCommunities";
import SyncPage from "./pages/admin/SyncPage";
import NotFound from "./pages/NotFound";
import { LOGIN_PATH } from "./utils/routes";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="archives" element={<Archives />} />
        <Route path="evenements/:id" element={<EventDetail />} />
        <Route path="communautes" element={<Communities />} />
        <Route path="communautes/:id" element={<CommunityDetail />} />
        <Route path="demander" element={<Assistant />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path={LOGIN_PATH} element={<Login />} />
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="studio" element={<Studio />} />
        <Route path="evenements" element={<ManageEvents />} />
        <Route path="communautes" element={<ManageCommunities />} />
        <Route path="synchronisation" element={<SyncPage />} />
      </Route>
    </Routes>
  );
}