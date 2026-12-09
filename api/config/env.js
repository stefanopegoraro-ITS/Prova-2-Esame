import "dotenv/config";

export const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || "chiave_segreta_academy_2026",
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || "academy",
    user: process.env.DB_USER || "utente_app",
    password: process.env.DB_PASSWORD || "Password123!",
  },
};
