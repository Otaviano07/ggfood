-- Adiciona a coluna dono_id na tabela restaurante, permitindo valores nulos temporariamente
ALTER TABLE restaurante ADD COLUMN dono_id BIGINT;

-- Define um dono padrão (usuário com id 1) para todos os restaurantes existentes
-- Isso é necessário porque a coluna será NOT NULL
UPDATE restaurante SET dono_id = 1 WHERE dono_id IS NULL;

-- Altera a coluna para não permitir valores nulos
ALTER TABLE restaurante ALTER COLUMN dono_id SET NOT NULL;

-- Adiciona a chave estrangeira para garantir a integridade referencial
ALTER TABLE restaurante ADD CONSTRAINT fk_restaurante_dono
FOREIGN KEY (dono_id) REFERENCES usuario(id);
