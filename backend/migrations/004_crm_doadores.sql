-- Etapa 3: campos mínimos do CRM. Backup antes de aplicar.
-- Esta migration roda uma vez por meio de scripts/migrate.js.
ALTER TABLE donors ADD COLUMN notes TEXT NULL;
ALTER TABLE projects ADD COLUMN category VARCHAR(100) NULL;
ALTER TABLE projects ADD COLUMN objective TEXT NULL;
ALTER TABLE projects ADD COLUMN audience VARCHAR(250) NULL;
ALTER TABLE projects ADD COLUMN results TEXT NULL;
