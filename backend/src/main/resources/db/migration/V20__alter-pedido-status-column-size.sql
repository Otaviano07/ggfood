-- Aumenta o tamanho da coluna de status para acomodar valores maiores
ALTER TABLE pedido ALTER COLUMN status TYPE VARCHAR(20);
