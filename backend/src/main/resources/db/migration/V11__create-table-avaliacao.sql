CREATE TABLE avaliacao (
    id BIGSERIAL NOT NULL PRIMARY KEY,
    nota INT NOT NULL,
    comentario TEXT,
    data_avaliacao TIMESTAMPTZ NOT NULL,
    pedido_id BIGINT NOT NULL UNIQUE,

    CONSTRAINT fk_avaliacao_pedido FOREIGN KEY (pedido_id) REFERENCES pedido (id)
);
