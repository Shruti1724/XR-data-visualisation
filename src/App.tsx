import { Navigate, Route, Routes } from "react-router-dom";
import CitiesPage from "./pages/CitiesPage";
import HomePage from "./pages/HomePage";
import InsightsPage from "./pages/InsightsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/cities" element={<CitiesPage />} />
      <Route path="/insights" element={<InsightsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
