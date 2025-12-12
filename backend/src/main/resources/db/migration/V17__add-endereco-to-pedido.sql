-- Adiciona a coluna endereco_id na tabela pedido
ALTER TABLE pedido ADD COLUMN endereco_id BIGINT;

-- Adiciona a chave estrangeira para garantir a integridade referencial
ALTER TABLE pedido ADD CONSTRAINT fk_pedido_endereco
FOREIGN KEY (endereco_id) REFERENCES endereco(id);

-- Remove a coluna de endereço antiga da tabela cliente
ALTER TABLE cliente DROP COLUMN IF EXISTS endereco;
