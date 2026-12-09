-- =====================================================================
-- Academy aziendale: dati di test
-- Da eseguire dopo schema.sql:
--   psql -U utente_app -d academy -f db/seed.sql
--
-- Tutti gli utenti hanno la stessa password: Password123!
-- (hash bcrypt con costo 12, generati con bcryptjs)
--
-- Utenti:
--   Referenti Academy: laura.bianchi@azienda.example, marco.ferri@azienda.example
--   Dipendenti:        mario.rossi, giulia.verdi, luca.esposito, sara.colombo,
--                      paolo.ricci (@azienda.example)
--                      elena.marino@azienda.example non ha assegnazioni (caso "elenco vuoto")
--
-- Dati inclusi per coprire tutti i casi d'uso:
--   - Corsi attivi e non attivi (non proponibili per nuove assegnazioni)
--   - Corsi obbligatori e facoltativi
--   - Un corso senza alcuna assegnazione (test eliminazione corso)
--   - Assegnazioni in tutti gli stati: Assegnato, Completato, Scaduto, Annullato
--   - Più mesi (settembre-dicembre 2026) e più categorie per testare filtri e statistiche
-- =====================================================================

BEGIN;

-- Svuota le tabelle e riparte con gli id da 1, così lo script si può rieseguire.
TRUNCATE assegnazioni_corso, corsi_academy, utenti RESTART IDENTITY CASCADE;

-- ---------------------------------------------------------------------
-- Utenti
-- ---------------------------------------------------------------------
INSERT INTO utenti (nome, cognome, email, password_hash, ruolo) VALUES
  ('Laura', 'Bianchi',  'laura.bianchi@azienda.example', '$2a$12$alvKs7gYG3Fm/CS6HPdAgOOHXaDVcOmHZng.yRuqSpkFMZYQht7bq', 'Referente Academy'),
  ('Marco', 'Ferri',    'marco.ferri@azienda.example',   '$2a$12$V/hu0XnTK/.vMmNH6aQUkeIVq11UCUOMKi6ldYo6Yo/cPnCcsJK3.', 'Referente Academy'),
  ('Mario', 'Rossi',    'mario.rossi@azienda.example',   '$2a$12$0.2lKXVy15CaZvFuKABmNO2jVrivKAMeXFb/EXAkGQMqfiLjNcPXG', 'Dipendente'),
  ('Giulia','Verdi',    'giulia.verdi@azienda.example',  '$2a$12$AmGQZhj4j2aOMNQ9e/CsuOYLzHbxe4G51ZOG7DAb22N4FXjmzFTIe', 'Dipendente'),
  ('Luca',  'Esposito', 'luca.esposito@azienda.example', '$2a$12$F4y3zKQP0IZeaav07waANenMAJ6BPxjwqcTMsq8Z47vPR1iuIQKom', 'Dipendente'),
  ('Sara',  'Colombo',  'sara.colombo@azienda.example',  '$2a$12$TXrsMAO1kMSuf/1V05M1YeISdeNJxJG1/Iwfm7iEzw3BlPKhNiJEG', 'Dipendente'),
  ('Paolo', 'Ricci',    'paolo.ricci@azienda.example',   '$2a$12$9X53pOKYwLy.MlMK2wiYA.Tl5rSEhLzcFAFyPDf4Q6YxRu66zp6YW', 'Dipendente'),
  ('Elena', 'Marino',   'elena.marino@azienda.example',  '$2a$12$/mh2BxA78z.l0hHM3qSk9.S.qErJCbQbaSfE/WUayF2BDiJgLKNpu', 'Dipendente');

-- ---------------------------------------------------------------------
-- Corsi Academy
-- ---------------------------------------------------------------------
INSERT INTO corsi_academy (titolo, descrizione, categoria, durata_ore, obbligatorio, attivo) VALUES
  ('Sicurezza sul lavoro - Modulo Base', 'Formazione obbligatoria D.Lgs. 81/08 sui rischi generali in ufficio.', 'Sicurezza', 4, TRUE, TRUE),
  ('Cybersecurity e Phishing', 'Come riconoscere email sospette, gestire le password e proteggere i dati aziendali.', 'Informatica', 2, TRUE, TRUE),
  ('GDPR e Privacy aziendale', 'Regolamento europeo sulla protezione dei dati personali e buone pratiche quotidiane.', 'Compliance', 3, TRUE, TRUE),
  ('Gestione efficace del tempo', 'Tecniche di prioritizzazione, pianificazione settimanale e riduzione delle distrazioni.', 'Soft Skills', 6, FALSE, TRUE),
  ('Public Speaking e Presentazioni', 'Strutturare slide efficaci e comunicare con chiarezza in riunione.', 'Soft Skills', 8, FALSE, TRUE),
  ('Excel Avanzato e Analisi Dati', 'Tabelle pivot, funzioni avanzate e automazione di reportistica.', 'Informatica', 10, FALSE, TRUE),
  ('Corso Obsoleto: Normativa 2020', 'Vecchio programma formativo non più in uso (test corso non attivo).', 'Compliance', 2, FALSE, FALSE);

-- ---------------------------------------------------------------------
-- Assegnazioni Corsi
-- Gli id di utenti e corsi si ricavano da email e titolo,
-- così il seed non dipende dai valori generati dalle colonne IDENTITY.
-- Nota: 'Excel Avanzato e Analisi Dati' non ha assegnazioni (test eliminazione).
-- ---------------------------------------------------------------------
INSERT INTO assegnazioni_corso
  (corso_id, dipendente_id, data_assegnazione, data_scadenza, stato, data_completamento)
SELECT c.corso_id,
       u.utente_id,
       v.data_assegnazione::date,
       v.data_scadenza::date,
       v.stato,
       v.data_completamento::date
FROM (VALUES
  -- Mario Rossi (2 completati, 1 assegnato, 1 scaduto)
  ('mario.rossi@azienda.example',   'Sicurezza sul lavoro - Modulo Base', '2026-09-01', '2026-09-30', 'Completato', '2026-09-18'),
  ('mario.rossi@azienda.example',   'Cybersecurity e Phishing',           '2026-10-05', '2026-10-31', 'Completato', '2026-10-20'),
  ('mario.rossi@azienda.example',   'GDPR e Privacy aziendale',           '2026-10-10', '2026-11-15', 'Scaduto',    NULL),
  ('mario.rossi@azienda.example',   'Gestione efficace del tempo',        '2026-12-01', '2026-12-31', 'Assegnato',  NULL),

  -- Giulia Verdi (2 completati, 1 assegnato, 1 annullato)
  ('giulia.verdi@azienda.example',  'Sicurezza sul lavoro - Modulo Base', '2026-09-01', '2026-09-30', 'Completato', '2026-09-12'),
  ('giulia.verdi@azienda.example',  'GDPR e Privacy aziendale',           '2026-10-01', '2026-10-31', 'Completato', '2026-10-25'),
  ('giulia.verdi@azienda.example',  'Public Speaking e Presentazioni',    '2026-11-05', '2026-11-30', 'Annullato',  NULL),
  ('giulia.verdi@azienda.example',  'Cybersecurity e Phishing',           '2026-12-02', '2026-12-28', 'Assegnato',  NULL),

  -- Luca Esposito (1 completato, 1 scaduto, 1 assegnato)
  ('luca.esposito@azienda.example', 'Cybersecurity e Phishing',           '2026-09-10', '2026-10-10', 'Completato', '2026-09-29'),
  ('luca.esposito@azienda.example', 'Sicurezza sul lavoro - Modulo Base', '2026-10-15', '2026-11-15', 'Scaduto',    NULL),
  ('luca.esposito@azienda.example', 'Gestione efficace del tempo',        '2026-12-01', '2027-01-15', 'Assegnato',  NULL),

  -- Sara Colombo (3 completati, 1 assegnato)
  ('sara.colombo@azienda.example',  'Sicurezza sul lavoro - Modulo Base', '2026-09-05', '2026-09-30', 'Completato', '2026-09-22'),
  ('sara.colombo@azienda.example',  'Cybersecurity e Phishing',           '2026-10-05', '2026-10-31', 'Completato', '2026-10-14'),
  ('sara.colombo@azienda.example',  'GDPR e Privacy aziendale',           '2026-11-02', '2026-11-30', 'Completato', '2026-11-20'),
  ('sara.colombo@azienda.example',  'Public Speaking e Presentazioni',    '2026-12-03', '2026-12-30', 'Assegnato',  NULL),

  -- Paolo Ricci (1 completato, 1 annullato, 1 assegnato)
  ('paolo.ricci@azienda.example',   'GDPR e Privacy aziendale',           '2026-09-15', '2026-10-15', 'Annullato',  NULL),
  ('paolo.ricci@azienda.example',   'Sicurezza sul lavoro - Modulo Base', '2026-11-01', '2026-11-30', 'Completato', '2026-11-18'),
  ('paolo.ricci@azienda.example',   'Cybersecurity e Phishing',           '2026-12-04', '2026-12-29', 'Assegnato',  NULL)
) AS v(email, titolo_corso, data_assegnazione, data_scadenza, stato, data_completamento)
JOIN utenti u        ON u.email = v.email
JOIN corsi_academy c ON c.titolo = v.titolo_corso;

COMMIT;
