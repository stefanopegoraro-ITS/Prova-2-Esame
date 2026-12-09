import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export function autentica(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ errore: "Token di autenticazione mancante o non valido." });
  }

  const token = authHeader.split(" ")[1];
  try {
    req.utente = jwt.verify(token, config.jwtSecret);
    next();
  } catch {
    return res.status(401).json({ errore: "Token scaduto o non valido." });
  }
}

export function soloReferente(req, res, next) {
  if (req.utente.ruolo !== "Referente Academy") {
    return res
      .status(403)
      .json({ errore: "Operazione consentita solo ai Referenti Academy." });
  }
  next();
}
