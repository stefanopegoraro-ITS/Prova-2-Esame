-- =====================================================================
-- Academy aziendale: schema del database
-- PostgreSQL 17
--
-- Esecuzione (da eseguire in un database dedicato, ad esempio "academy"):
--   psql -U utente_app -d academy -f db/schema.sql
--
-- ATTENZIONE: lo script elimina e ricrea le tabelle, quindi cancella
-- tutti i dati presenti. Serve a poter ripartire da zero durante lo sviluppo.
-- =====================================================================

BEGIN;

DROP TABLE IF EXISTS assegnazioni_corso;
DROP TABLE IF EXISTS corsi_academy;
DROP TABLE IF EXISTS utenti;

-- ---------------------------------------------------------------------
-- Utenti
-- La password non viene mai salvata in chiaro: si salva solo l'hash bcrypt.
-- ---------------------------------------------------------------------
CREATE TABLE utenti (
    utente_id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome           VARCHAR(50)  NOT NULL CHECK (btrim(nome) <> ''),
    cognome        VARCHAR(50)  NOT NULL CHECK (btrim(cognome) <> ''),
    email          VARCHAR(100) NOT NULL UNIQUE CHECK (position('@' IN email) > 1),
    password_hash  VARCHAR(255) NOT NULL CHECK (btrim(password_hash) <> ''),
    ruolo          VARCHAR(20)  NOT NULL DEFAULT 'Dipendente'
                   CHECK (ruolo IN ('Dipendente', 'Referente Academy')),
    data_creazione TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- Corsi Academy
-- ---------------------------------------------------------------------
CREATE TABLE corsi_academy (
    corso_id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titolo         VARCHAR(150) NOT NULL UNIQUE CHECK (btrim(titolo) <> ''),
    descrizione    TEXT         NOT NULL DEFAULT '',
    categoria      VARCHAR(50)  NOT NULL CHECK (btrim(categoria) <> ''),
    durata_ore     INTEGER      NOT NULL CHECK (durata_ore > 0),
    obbligatorio   BOOLEAN      NOT NULL DEFAULT FALSE,
    attivo         BOOLEAN      NOT NULL DEFAULT TRUE,
    data_creazione TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- Assegnazioni dei corsi ai dipendenti
-- ON DELETE RESTRICT su corso_id impedisce a livello DB di eliminare
-- un corso che ha assegnazioni collegate (requisito obbligatorio).
-- ---------------------------------------------------------------------
CREATE TABLE assegnazioni_corso (
    assegnazione_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    corso_id           INTEGER     NOT NULL REFERENCES corsi_academy (corso_id) ON DELETE RESTRICT,
    dipendente_id      INTEGER     NOT NULL REFERENCES utenti (utente_id) ON DELETE CASCADE,
    data_assegnazione  DATE        NOT NULL DEFAULT CURRENT_DATE,
    data_scadenza      DATE        NOT NULL,
    stato              VARCHAR(20) NOT NULL DEFAULT 'Assegnato'
                       CHECK (stato IN ('Assegnato', 'Completato', 'Scaduto', 'Annullato')),
    data_completamento DATE,

    -- La data di scadenza non può essere precedente alla data di assegnazione
    CONSTRAINT assegnazioni_scadenza_ck CHECK (data_scadenza >= data_assegnazione),

    -- Se il corso è completato, data_completamento è obbligatoria e >= data_assegnazione;
    -- negli altri stati deve essere NULL.
    CONSTRAINT assegnazioni_completamento_ck CHECK (
        (stato = 'Completato' AND data_completamento IS NOT NULL AND data_completamento >= data_assegnazione)
        OR (stato <> 'Completato' AND data_completamento IS NULL)
    )
);

COMMIT;
