import { Router } from "express";
import { pool } from "../config/db.js";
import { autentica, soloReferente } from "../middlewares/auth.js";

const router = Router();

// GET /api/statistiche/academy
router.get("/academy", autentica, soloReferente, async (req, res, next) => {
  try {
    const { mese, categoria, dipendente_id } = req.query;
    const condizioni = [];
    const valori = [];

    if (mese) {
      valori.push(mese);
      condizioni.push(
        `to_char(a.data_assegnazione, 'YYYY-MM') = $${valori.length}`,
      );
    }
    if (categoria) {
      valori.push(categoria);
      condizioni.push(`c.categoria = $${valori.length}`);
    }
    if (dipendente_id) {
      valori.push(dipendente_id);
      condizioni.push(`a.dipendente_id = $${valori.length}`);
    }

    const where = condizioni.length ? `WHERE ${condizioni.join(" AND ")}` : "";

    const result = await pool.query(
      `SELECT to_char(a.data_assegnazione, 'YYYY-MM') AS mese,
              c.categoria,
              COUNT(*)::int AS "numeroAssegnazioni",
              COUNT(*) FILTER (WHERE a.stato = 'Completato')::int AS "numeroCompletamenti",
              ROUND(
                (COUNT(*) FILTER (WHERE a.stato = 'Completato')::numeric / NULLIF(COUNT(*), 0)) * 100,
                2
              )::float AS "percentualeCompletamento"
       FROM assegnazioni_corso a
       JOIN corsi_academy c ON c.corso_id = a.corso_id
       ${where}
       GROUP BY to_char(a.data_assegnazione, 'YYYY-MM'), c.categoria
       ORDER BY mese DESC, c.categoria ASC`,
      valori,
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

export default router;
