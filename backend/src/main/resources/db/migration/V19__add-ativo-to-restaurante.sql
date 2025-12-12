-- Adiciona a coluna 'ativo' na tabela de restaurante, com o valor padrão 'true'
ALTER TABLE restaurante ADD COLUMN ativo BOOLEAN NOT NULL DEFAULT true;
