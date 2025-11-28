import { Routes, Route, Navigate } from "react-router-dom";
import { UserProvider, useUser } from "./contexts/UserContext";

import Login from "./components/Login";
import Layout from "./components/Layouts";

// Patient pages
import Home from "./pages/Home";
import KasallikTarixi from "./pages/KasallikTarixi";
import Profile from "./pages/Profile";
import HospitalDashboard from "./components/HospitalDashboard";
import AmbulanceDashboard from "./components/AmbulanceDashboard";

// Doctor

// Ambulance


function App() {
  return (
    <UserProvider>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* BEMOR */}
        <Route element={<PatientGuard><Layout /></PatientGuard>}>
          <Route path="/" element={<HomeWrapper />} />
          <Route path="/history" element={<KasallikTarixiWrapper />} />
          <Route path="/profile" element={<ProfileWrapper />} />
        </Route>

        {/* DOCTOR */}
        <Route
          path="/doctor"
          element={
            <RoleGuard allowed="doctor">
              <HospitalDashboard />
            </RoleGuard>
          }
        />

        {/* AMBULANCE */}
        <Route
          path="/ambulance"
          element={
            <RoleGuard allowed="ambulance">
              <AmbulanceDashboard />
            </RoleGuard>
          }
        />

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </UserProvider>
  );
}

/* Guards for protection */
function PatientGuard({ children }) {
  const { user } = useUser();
  if (!user) return <Navigate to="/login" />;
  if (user.role !== "patient") return <Navigate to="/login" />;
  return children;
}

function RoleGuard({ children, allowed }) {
  const { user } = useUser();
  if (!user) return <Navigate to="/login" />;
  if (user.role !== allowed) return <Navigate to="/login" />;
  return children;
}

/* Wrappers */
function HomeWrapper() {
  const { user } = useUser();
  return <Home patientId={user.id} patientName={user.name} phone={user.phone} />;
}

function KasallikTarixiWrapper() {
  const { user } = useUser();
  return <KasallikTarixi patientId={user.id} />;
}

function ProfileWrapper() {
  const { user } = useUser();
  return <Profile patientId={user.id} name={user.name} phone={user.phone} />;
}

export default App;
