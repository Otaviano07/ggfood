ALTER TABLE pedido ADD COLUMN entregador_id BIGINT;

ALTER TABLE pedido ADD CONSTRAINT fk_pedido_entregador FOREIGN KEY (entregador_id) REFERENCES entregador (id);
