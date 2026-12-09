import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Navbar from "./components/Navbar";

// Wrapper temporaneo per mostrare la Navbar anche nelle pagine ancora da sviluppare
const PageLayout = ({ title }) => (
  <div>
    <Navbar />
    <main
      style={{ maxWidth: "1000px", margin: "2rem auto", padding: "0 1rem" }}
    >
      <h2>{title}</h2>
    </main>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rotta pubblica di Login */}
          <Route path="/login" element={<Login />} />

          {/* Dashboard comune */}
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
                <PageLayout title="Area Corsi Dipendente" />
              </ProtectedRoute>
            }
          />

          {/* Rotte riservate al Referente Academy */}
          <Route
            path="/catalogo-corsi"
            element={
              <ProtectedRoute allowedRoles={["Referente Academy"]}>
                <PageLayout title="Gestione Catalogo Corsi" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assegnazioni"
            element={
              <ProtectedRoute allowedRoles={["Referente Academy"]}>
                <PageLayout title="Gestione Assegnazioni" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/statistiche"
            element={
              <ProtectedRoute allowedRoles={["Referente Academy"]}>
                <PageLayout title="Riepilogo e Statistiche" />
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
