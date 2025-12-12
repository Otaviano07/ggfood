CREATE TABLE cliente (
    id BIGINT NOT NULL PRIMARY KEY,
    telefone VARCHAR(20),
    endereco VARCHAR(255),
    CONSTRAINT fk_cliente_usuario FOREIGN KEY (id) REFERENCES usuario (id)
);
