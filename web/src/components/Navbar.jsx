import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "1rem 2rem",
        backgroundColor: "#1e293b",
        color: "white",
      }}
    >
      <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
        <Link
          to="/dashboard"
          style={{
            color: "white",
            textDecoration: "none",
            fontWeight: "bold",
            fontSize: "1.1rem",
          }}
        >
          Academy Aziendale
        </Link>

        {/* Link per Dipendente */}
        {user.ruolo === "Dipendente" && (
          <Link
            to="/miei-corsi"
            style={{ color: "#cbd5e1", textDecoration: "none" }}
          >
            I miei corsi
          </Link>
        )}

        {/* Link per Referente Academy */}
        {user.ruolo === "Referente Academy" && (
          <>
            <Link
              to="/catalogo-corsi"
              style={{ color: "#cbd5e1", textDecoration: "none" }}
            >
              Catalogo Corsi
            </Link>
            <Link
              to="/assegnazioni"
              style={{ color: "#cbd5e1", textDecoration: "none" }}
            >
              Assegnazioni
            </Link>
            <Link
              to="/statistiche"
              style={{ color: "#cbd5e1", textDecoration: "none" }}
            >
              Statistiche
            </Link>
          </>
        )}
      </div>

      <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
        <span style={{ fontSize: "0.9rem", color: "#94a3b8" }}>
          {user.nome} ({user.ruolo})
        </span>
        <button
          onClick={handleLogout}
          style={{
            padding: "0.4rem 0.8rem",
            backgroundColor: "#ef4444",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Esci
        </button>
      </div>
    </nav>
  );
}
