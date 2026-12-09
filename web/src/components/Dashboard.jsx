import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";

export default function Dashboard() {
  const { user } = useAuth();

  const cardStyle = {
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    padding: "1.5rem",
    backgroundColor: "#f8fafc",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "1rem",
  };

  const buttonStyle = {
    display: "inline-block",
    padding: "0.6rem 1rem",
    backgroundColor: "#2563eb",
    color: "white",
    textDecoration: "none",
    borderRadius: "4px",
    textAlign: "center",
    fontWeight: "500",
  };

  return (
    <div>
      <Navbar />
      <main
        style={{ maxWidth: "1000px", margin: "2rem auto", padding: "0 1rem" }}
      >
        <h1>Benvenuto nella Dashboard, {user?.nome}</h1>
        <p style={{ color: "#475569", marginBottom: "2rem" }}>
          Ruolo attuale: <strong>{user?.ruolo}</strong>. Seleziona un'area per
          iniziare.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {/* Sezione Dipendente */}
          {user?.ruolo === "Dipendente" && (
            <div style={cardStyle}>
              <div>
                <h3 style={{ marginTop: 0 }}>I Miei Percorsi Formativi</h3>
                <p style={{ color: "#64748b" }}>
                  Consulta i corsi che ti sono stati assegnati, controlla le
                  scadenze e segna le attività completate.
                </p>
              </div>
              <Link to="/miei-corsi" style={buttonStyle}>
                Vai ai miei corsi
              </Link>
            </div>
          )}

          {/* Sezione Referente Academy */}
          {user?.ruolo === "Referente Academy" && (
            <>
              <div style={cardStyle}>
                <div>
                  <h3 style={{ marginTop: 0 }}>Gestione Catalogo Corsi</h3>
                  <p style={{ color: "#64748b" }}>
                    Crea nuovi corsi interni, modifica i dettagli, gestisci
                    categorie e attiva o disattiva i corsi.
                  </p>
                </div>
                <Link to="/catalogo-corsi" style={buttonStyle}>
                  Gestisci Catalogo
                </Link>
              </div>

              <div style={cardStyle}>
                <div>
                  <h3 style={{ marginTop: 0 }}>Assegnazione Corsi</h3>
                  <p style={{ color: "#64748b" }}>
                    Assegna i corsi attivi ai dipendenti, monitora lo stato di
                    avanzamento e gestisci le scadenze.
                  </p>
                </div>
                <Link to="/assegnazioni" style={buttonStyle}>
                  Gestisci Assegnazioni
                </Link>
              </div>

              <div style={cardStyle}>
                <div>
                  <h3 style={{ marginTop: 0 }}>Riepilogo e Statistiche</h3>
                  <p style={{ color: "#64748b" }}>
                    Visualizza i dati aggregati per mese e categoria e controlla
                    le percentuali di completamento.
                  </p>
                </div>
                <Link to="/statistiche" style={buttonStyle}>
                  Vedi Statistiche
                </Link>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
