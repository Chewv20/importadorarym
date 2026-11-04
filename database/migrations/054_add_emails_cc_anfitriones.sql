-- Correos en copia (CC) por anfitrión: al registrarse una visita en el kiosco,
-- el aviso llega al anfitrión y, en copia, a estas direcciones (asistente,
-- jefe de área, recepción…). Lista separada por comas, ya normalizada y
-- validada por el panel (máx. 5). NULL = sin copias.
-- Idempotente (IF NOT EXISTS) para poder re-ejecutar sin romper.

ALTER TABLE anfitriones
    ADD COLUMN IF NOT EXISTS emails_cc VARCHAR(500) DEFAULT NULL AFTER email;
