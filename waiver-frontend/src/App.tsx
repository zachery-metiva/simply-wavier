import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import WaiverForm from "./components/WaiverForm/WaiverForm";
import SuccessScreen from "./components/SuccessScreen";
import WaiverView from "./components/WaiverView";
import ResendForm from "./components/ResendForm";
import AdminLogin from "./components/admin/AdminLogin";
import WaiverList from "./components/admin/WaiverList";
import WaiverDetail from "./components/admin/WaiverDetail";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WaiverForm />} />
        <Route path="/success" element={<SuccessScreen />} />
        <Route path="/waiver/:token" element={<WaiverView />} />
        <Route path="/waiver/:token/expired" element={<ResendForm />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/waivers" element={<WaiverList />} />
        <Route path="/admin/waivers/:id" element={<WaiverDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
