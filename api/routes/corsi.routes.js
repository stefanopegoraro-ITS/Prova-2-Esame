import { Router } from "express";
import { pool } from "../config/db.js";
import { autentica, soloReferente } from "../middlewares/auth.js";

const router = Router();

// Tutte le rotte dei corsi richiedono autenticazione
router.use(autentica);

// GET /api/corsi
router.get("/", async (req, res, next) => {
  try {
    const { categoria, attivo } = req.query;
    const condizioni = [];
    const valori = [];

    if (categoria) {
      valori.push(categoria);
      condizioni.push(`categoria = $${valori.length}`);
    }
    if (attivo !== undefined && attivo !== "") {
      valori.push(attivo === "true");
      condizioni.push(`attivo = $${valori.length}`);
    }

    const where = condizioni.length ? `WHERE ${condizioni.join(" AND ")}` : "";
    const result = await pool.query(
      `SELECT * FROM corsi_academy ${where} ORDER BY corso_id ASC`,
      valori,
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/corsi/:id
router.get("/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM corsi_academy WHERE corso_id = $1",
      [req.params.id],
    );
    if (!result.rows[0]) {
      return res.status(404).json({ errore: "Corso non trovato." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/corsi
router.post("/", soloReferente, async (req, res, next) => {
  try {
    const {
      titolo,
      descrizione = "",
      categoria,
      durata_ore,
      obbligatorio = false,
      attivo = true,
    } = req.body;

    if (!titolo?.trim()) {
      return res
        .status(400)
        .json({ errore: "Il titolo del corso è obbligatorio." });
    }
    if (!categoria?.trim()) {
      return res
        .status(400)
        .json({ errore: "La categoria del corso è obbligatoria." });
    }
    if (!Number.isInteger(Number(durata_ore)) || Number(durata_ore) <= 0) {
      return res
        .status(400)
        .json({ errore: "La durata prevista deve essere maggiore di zero." });
    }

    const result = await pool.query(
      `INSERT INTO corsi_academy (titolo, descrizione, categoria, durata_ore, obbligatorio, attivo)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        titolo.trim(),
        descrizione.trim(),
        categoria.trim(),
        Number(durata_ore),
        Boolean(obbligatorio),
        Boolean(attivo),
      ],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      return res
        .status(409)
        .json({ errore: "Esiste già un corso con questo titolo." });
    }
    next(err);
  }
});

// PUT /api/corsi/:id
router.put("/:id", soloReferente, async (req, res, next) => {
  try {
    const {
      titolo,
      descrizione = "",
      categoria,
      durata_ore,
      obbligatorio = false,
      attivo = true,
    } = req.body;

    if (!titolo?.trim() || !categoria?.trim()) {
      return res
        .status(400)
        .json({ errore: "Titolo e categoria sono obbligatori." });
    }
    if (!Number.isInteger(Number(durata_ore)) || Number(durata_ore) <= 0) {
      return res
        .status(400)
        .json({ errore: "La durata prevista deve essere maggiore di zero." });
    }

    const result = await pool.query(
      `UPDATE corsi_academy
       SET titolo = $1, descrizione = $2, categoria = $3, durata_ore = $4, obbligatorio = $5, attivo = $6
       WHERE corso_id = $7
       RETURNING *`,
      [
        titolo.trim(),
        descrizione.trim(),
        categoria.trim(),
        Number(durata_ore),
        Boolean(obbligatorio),
        Boolean(attivo),
        req.params.id,
      ],
    );
    if (!result.rows[0]) {
      return res.status(404).json({ errore: "Corso non trovato." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      return res
        .status(409)
        .json({ errore: "Esiste già un corso con questo titolo." });
    }
    next(err);
  }
});

// PUT /api/corsi/:id/disattiva
router.put("/:id/disattiva", soloReferente, async (req, res, next) => {
  try {
    const result = await pool.query(
      "UPDATE corsi_academy SET attivo = FALSE WHERE corso_id = $1 RETURNING *",
      [req.params.id],
    );
    if (!result.rows[0]) {
      return res.status(404).json({ errore: "Corso non trovato." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/corsi/:id
router.delete("/:id", soloReferente, async (req, res, next) => {
  try {
    const result = await pool.query(
      "DELETE FROM corsi_academy WHERE corso_id = $1 RETURNING corso_id",
      [req.params.id],
    );
    if (!result.rows[0]) {
      return res.status(404).json({ errore: "Corso non trovato." });
    }
    res.json({ messaggio: "Corso eliminato con successo." });
  } catch (err) {
    if (err.code === "23503") {
      return res.status(409).json({
        errore:
          "Impossibile eliminare il corso perché ha assegnazioni collegate. Puoi disattivarlo.",
      });
    }
    next(err);
  }
});

export default router;
