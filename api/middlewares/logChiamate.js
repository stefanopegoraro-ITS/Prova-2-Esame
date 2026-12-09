export function logChiamate(req, res, next) {
  const inizio = Date.now();
  res.on("finish", () => {
    const durata = Date.now() - inizio;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durata}ms)`,
    );
  });
  next();
}
