CREATE TABLE pedido (
    id BIGSERIAL NOT NULL PRIMARY KEY,
    subtotal DECIMAL(10,2) NOT NULL,
    taxa_frete DECIMAL(10,2) NOT NULL,
    valor_total DECIMAL(10,2) NOT NULL,
    data_criacao TIMESTAMPTZ NOT NULL,
    data_confirmacao TIMESTAMPTZ,
    data_cancelamento TIMESTAMPTZ,
    data_entrega TIMESTAMPTZ,
    status VARCHAR(10) NOT NULL,
    cliente_id BIGINT NOT NULL,
    restaurante_id BIGINT NOT NULL,
    forma_pagamento_id BIGINT NOT NULL,

    CONSTRAINT fk_pedido_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
    CONSTRAINT fk_pedido_restaurante FOREIGN KEY (restaurante_id) REFERENCES restaurante (id),
    CONSTRAINT fk_pedido_forma_pagamento FOREIGN KEY (forma_pagamento_id) REFERENCES forma_pagamento (id)
);
