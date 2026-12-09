export function rottaNonTrovata(req, res) {
  res
    .status(404)
    .json({ errore: `Rotta non trovata: ${req.method} ${req.originalUrl}` });
}

export function gestioneErrori(err, _req, res, _next) {
  console.error("Errore non gestito:", err);

  // Gestione centralizzata errori PostgreSQL
  if (err.code === "23505") {
    return res
      .status(409)
      .json({ errore: "Valore duplicato: record già esistente." });
  }
  if (err.code === "23503") {
    return res.status(409).json({
      errore:
        "Operazione non consentita: esistono record collegati a questo elemento.",
    });
  }
  if (err.code === "23514") {
    return res
      .status(400)
      .json({ errore: "Dati non validi rispetto ai vincoli del database." });
  }

  const status = err.status || 500;
  res
    .status(status)
    .json({ errore: err.message || "Errore interno del server." });
}
