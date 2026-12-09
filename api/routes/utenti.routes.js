import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";
import { config } from "../config/env.js";
import { autentica, soloReferente } from "../middlewares/auth.js";

const router = Router();

// POST /api/utenti/register
router.post("/register", async (req, res, next) => {
  try {
    const { nome, cognome, email, password, ruolo } = req.body;

    if (
      !nome?.trim() ||
      !cognome?.trim() ||
      !email?.trim() ||
      !password?.trim()
    ) {
      return res
        .status(400)
        .json({ errore: "Nome, cognome, email e password sono obbligatori." });
    }
    if (!email.includes("@")) {
      return res.status(400).json({ errore: "Formato email non valido." });
    }

    const ruoloValido =
      ruolo === "Referente Academy" ? "Referente Academy" : "Dipendente";
    const hash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO utenti (nome, cognome, email, password_hash, ruolo)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING utente_id, nome, cognome, email, ruolo`,
      [
        nome.trim(),
        cognome.trim(),
        email.trim().toLowerCase(),
        hash,
        ruoloValido,
      ],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ errore: "Email già registrata." });
    }
    next(err);
  }
});

// POST /api/utenti/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password?.trim()) {
      return res
        .status(400)
        .json({ errore: "Email e password sono obbligatorie." });
    }

    const result = await pool.query("SELECT * FROM utenti WHERE email = $1", [
      email.trim().toLowerCase(),
    ]);
    const utente = result.rows[0];

    if (!utente || !(await bcrypt.compare(password, utente.password_hash))) {
      return res.status(401).json({ errore: "Credenziali non valide." });
    }

    const datiUtente = {
      utente_id: utente.utente_id,
      nome: utente.nome,
      cognome: utente.cognome,
      email: utente.email,
      ruolo: utente.ruolo,
    };

    const token = jwt.sign(datiUtente, config.jwtSecret, { expiresIn: "8h" });
    res.json({ token, utente: datiUtente });
  } catch (err) {
    next(err);
  }
});

// GET /api/utenti/dipendenti
router.get("/dipendenti", autentica, soloReferente, async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT utente_id, nome, cognome, email
       FROM utenti
       WHERE ruolo = 'Dipendente'
       ORDER BY cognome, nome`,
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

export default router;
