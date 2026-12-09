import { Router } from "express";
import { pool } from "../config/db.js";
import { autentica, soloReferente } from "../middlewares/auth.js";

const router = Router();

router.use(autentica);

// GET /api/assegnazioni-corsi
router.get("/", async (req, res, next) => {
  try {
    const { stato, categoria, corso_id, dipendente_id } = req.query;
    const condizioni = [];
    const valori = [];

    if (req.utente.ruolo === "Dipendente") {
      valori.push(req.utente.utente_id);
      condizioni.push(`a.dipendente_id = $${valori.length}`);
    } else if (dipendente_id) {
      valori.push(dipendente_id);
      condizioni.push(`a.dipendente_id = $${valori.length}`);
    }

    if (stato) {
      valori.push(stato);
      condizioni.push(`a.stato = $${valori.length}`);
    }
    if (categoria) {
      valori.push(categoria);
      condizioni.push(`c.categoria = $${valori.length}`);
    }
    if (corso_id) {
      valori.push(corso_id);
      condizioni.push(`a.corso_id = $${valori.length}`);
    }

    const where = condizioni.length ? `WHERE ${condizioni.join(" AND ")}` : "";

    const result = await pool.query(
      `SELECT a.*,
              c.titolo AS corso_titolo,
              c.descrizione AS corso_descrizione,
              c.categoria AS corso_categoria,
              c.durata_ore AS corso_durata_ore,
              c.obbligatorio AS corso_obbligatorio,
              u.nome AS dipendente_nome,
              u.cognome AS dipendente_cognome,
              u.email AS dipendente_email
       FROM assegnazioni_corso a
       JOIN corsi_academy c ON c.corso_id = a.corso_id
       JOIN utenti u ON u.utente_id = a.dipendente_id
       ${where}
       ORDER BY a.data_scadenza ASC, a.assegnazione_id DESC`,
      valori,
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/assegnazioni-corsi/:id
router.get("/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT a.*,
              c.titolo AS corso_titolo,
              c.descrizione AS corso_descrizione,
              c.categoria AS corso_categoria,
              c.durata_ore AS corso_durata_ore,
              c.obbligatorio AS corso_obbligatorio,
              u.nome AS dipendente_nome,
              u.cognome AS dipendente_cognome,
              u.email AS dipendente_email
       FROM assegnazioni_corso a
       JOIN corsi_academy c ON c.corso_id = a.corso_id
       JOIN utenti u ON u.utente_id = a.dipendente_id
       WHERE a.assegnazione_id = $1`,
      [req.params.id],
    );
    const assegnazione = result.rows[0];

    if (!assegnazione) {
      return res.status(404).json({ errore: "Assegnazione non trovata." });
    }
    if (
      req.utente.ruolo === "Dipendente" &&
      assegnazione.dipendente_id !== req.utente.utente_id
    ) {
      return res
        .status(403)
        .json({
          errore: "Non puoi visualizzare assegnazioni di altri dipendenti.",
        });
    }
    res.json(assegnazione);
  } catch (err) {
    next(err);
  }
});

// POST /api/assegnazioni-corsi
router.post("/", soloReferente, async (req, res, next) => {
  try {
    const { corso_id, dipendente_id, data_assegnazione, data_scadenza } =
      req.body;

    if (!corso_id || !dipendente_id || !data_scadenza) {
      return res
        .status(400)
        .json({
          errore: "Corso, dipendente e data di scadenza sono obbligatori.",
        });
    }

    const dataAss = data_assegnazione || new Date().toISOString().slice(0, 10);
    if (data_scadenza < dataAss) {
      return res
        .status(400)
        .json({
          errore:
            "La data di scadenza non può essere precedente alla data di assegnazione.",
        });
    }

    const corsoRes = await pool.query(
      "SELECT attivo FROM corsi_academy WHERE corso_id = $1",
      [corso_id],
    );
    if (!corsoRes.rows[0]) {
      return res.status(404).json({ errore: "Corso non trovato." });
    }
    if (!corsoRes.rows[0].attivo) {
      return res
        .status(400)
        .json({ errore: "Impossibile assegnare un corso non attivo." });
    }

    const dipRes = await pool.query(
      "SELECT ruolo FROM utenti WHERE utente_id = $1",
      [dipendente_id],
    );
    if (!dipRes.rows[0] || dipRes.rows[0].ruolo !== "Dipendente") {
      return res.status(400).json({ errore: "Dipendente non valido." });
    }

    const result = await pool.query(
      `INSERT INTO assegnazioni_corso (corso_id, dipendente_id, data_assegnazione, data_scadenza, stato)
       VALUES ($1, $2, $3, $4, 'Assegnato')
       RETURNING *`,
      [corso_id, dipendente_id, dataAss, data_scadenza],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/assegnazioni-corsi/:id
router.put("/:id", soloReferente, async (req, res, next) => {
  try {
    const { data_assegnazione, data_scadenza, stato, data_completamento } =
      req.body;
    const statiValidi = ["Assegnato", "Completato", "Scaduto", "Annullato"];

    if (!statiValidi.includes(stato)) {
      return res
        .status(400)
        .json({ errore: "Stato dell'assegnazione non valido." });
    }
    if (data_scadenza < data_assegnazione) {
      return res
        .status(400)
        .json({
          errore:
            "La data di scadenza non può essere precedente alla data di assegnazione.",
        });
    }
    if (
      stato === "Completato" &&
      (!data_completamento || data_completamento < data_assegnazione)
    ) {
      return res.status(400).json({
        errore:
          "La data di completamento è obbligatoria e non può essere precedente alla data di assegnazione.",
      });
    }

    const dataComplFinale = stato === "Completato" ? data_completamento : null;

    const result = await pool.query(
      `UPDATE assegnazioni_corso
       SET data_assegnazione = $1, data_scadenza = $2, stato = $3, data_completamento = $4
       WHERE assegnazione_id = $5
       RETURNING *`,
      [data_assegnazione, data_scadenza, stato, dataComplFinale, req.params.id],
    );
    if (!result.rows[0]) {
      return res.status(404).json({ errore: "Assegnazione non trovata." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/assegnazioni-corsi/:id/completa
router.put("/:id/completa", async (req, res, next) => {
  try {
    const check = await pool.query(
      "SELECT * FROM assegnazioni_corso WHERE assegnazione_id = $1",
      [req.params.id],
    );
    const assegnazione = check.rows[0];

    if (!assegnazione) {
      return res.status(404).json({ errore: "Assegnazione non trovata." });
    }
    if (
      req.utente.ruolo === "Dipendente" &&
      assegnazione.dipendente_id !== req.utente.utente_id
    ) {
      return res
        .status(403)
        .json({
          errore: "Puoi segnare come completati solo i corsi assegnati a te.",
        });
    }
    if (assegnazione.stato === "Annullato") {
      return res
        .status(400)
        .json({
          errore: "Non è possibile completare un'assegnazione annullata.",
        });
    }

    const oggi = new Date().toISOString().slice(0, 10);
    const dataAssegnazioneStr = assegnazione.data_assegnazione
      .toISOString()
      .slice(0, 10);
    const dataCompletamento =
      oggi >= dataAssegnazioneStr ? oggi : dataAssegnazioneStr;

    const result = await pool.query(
      `UPDATE assegnazioni_corso
       SET stato = 'Completato', data_completamento = $1
       WHERE assegnazione_id = $2
       RETURNING *`,
      [dataCompletamento, req.params.id],
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/assegnazioni-corsi/:id/annulla
router.put("/:id/annulla", soloReferente, async (req, res, next) => {
  try {
    const result = await pool.query(
      `UPDATE assegnazioni_corso
       SET stato = 'Annullato', data_completamento = NULL
       WHERE assegnazione_id = $1
       RETURNING *`,
      [req.params.id],
    );
    if (!result.rows[0]) {
      return res.status(404).json({ errore: "Assegnazione non trovata." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
