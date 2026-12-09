import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Login from "./pages/Login";

// Componenti segnaposto da sostituire man mano che crei le pagine
const Dashboard = () => {
  const { user, logout } = useAuth();
  return (
    <div style={{ padding: "2rem" }}>
      <h1>
        Benvenuto, {user?.nome} ({user?.ruolo})
      </h1>
      <button onClick={logout}>Esci</button>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rotta pubblica di Login */}
          <Route path="/login" element={<Login />} />

          {/* Dashboard comune (poi mostrerà menu diversi in base al ruolo) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Rotte riservate al Dipendente */}
          <Route
            path="/miei-corsi"
            element={
              <ProtectedRoute allowedRoles={["Dipendente"]}>
                <div>Area Corsi Dipendente</div>
              </ProtectedRoute>
            }
          />

          {/* Rotte riservate al Referente Academy */}
          <Route
            path="/catalogo-corsi"
            element={
              <ProtectedRoute allowedRoles={["Referente Academy"]}>
                <div>Gestione Catalogo Corsi</div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/assegnazioni"
            element={
              <ProtectedRoute allowedRoles={["Referente Academy"]}>
                <div>Gestione Assegnazioni</div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/statistiche"
            element={
              <ProtectedRoute allowedRoles={["Referente Academy"]}>
                <div>Riepilogo e Statistiche</div>
              </ProtectedRoute>
            }
          />

          {/* Redirect di default */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
