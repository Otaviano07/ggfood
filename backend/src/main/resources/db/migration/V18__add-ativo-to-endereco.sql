-- Adiciona a coluna 'ativo' na tabela de endereço, com o valor padrão 'true'
ALTER TABLE endereco ADD COLUMN ativo BOOLEAN NOT NULL DEFAULT true;
