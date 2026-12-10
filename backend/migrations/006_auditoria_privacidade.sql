-- AUD-016: uma foto pública exige referência de autorização verificável.
-- Registros aprovados anteriormente ficam privados até nova revisão documental.
ALTER TABLE photos ADD COLUMN authorization_reference VARCHAR(250) NULL;
UPDATE photos SET approved = FALSE, approved_by = NULL, approved_at = NULL
 WHERE authorization_reference IS NULL;
-- NOTA: esta migration é aplicada uma única vez pelo gerenciador existente.
-- Faça backup antes de aplicar. Em caso de falha, NÃO execute novamente sem conferir o esquema.
