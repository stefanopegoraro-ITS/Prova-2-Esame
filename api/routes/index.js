import { Router } from "express";
import utentiRoutes from "./utenti.routes.js";
import corsiRoutes from "./corsi.routes.js";
import assegnazioniRoutes from "./assegnazioni.routes.js";
import statisticheRoutes from "./statistiche.routes.js";

const router = Router();

router.use("/utenti", utentiRoutes);
router.use("/corsi", corsiRoutes);
router.use("/assegnazioni-corsi", assegnazioniRoutes);
router.use("/statistiche", statisticheRoutes);

export default router;
