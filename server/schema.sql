CREATE DATABASE IF NOT EXISTS woodteam_test
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE woodteam_test;

CREATE TABLE clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(50) UNIQUE,
    telefone VARCHAR(20),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE materiais (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    unidade ENUM('m2', 'm', 'un') NOT NULL DEFAULT 'un',
    preco_unitario DECIMAL(10,2) NOT NULL,
    stock DECIMAL(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE encomendas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    descricao VARCHAR(255) NOT NULL,
    estado ENUM('pendente', 'em_producao', 'concluida', 'entregue')
        NOT NULL DEFAULT 'pendente',
    data_entrega DATE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_enc_cliente FOREIGN KEY (cliente_id)
        REFERENCES clientes(id) ON DELETE RESTRICT,
    INDEX idx_estado (estado)
);

CREATE TABLE encomenda_materiais (
    encomenda_id INT NOT NULL,
    material_id INT NOT NULL,
    quantidade DECIMAL (10,2) NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (encomenda_id, material_id),
    FOREIGN KEY (encomenda_id) REFERENCES encomendas(id) ON DELETE CASCADE,
    FOREIGN KEY (material_id) REFERENCES materiais(id) ON DELETE RESTRICT
);

/* DADOS DE TESTE */

INSERT INTO clientes (nome, email, telefone) VALUES
('Ana Ribeiro', 'ana@email.pt', '912345678'),
('Carpintaria Lopes', 'geral@lopes.pt', '219876543'),
('Hotel Serra', 'compras@hotelserra.pt', '219111222');

INSERT INTO encomendas (cliente_id, descricao, estado, data_entrega) VALUES
(1, 'Roupeiro embutido quarto', 'em_producao', '2027-01-15'),
(1, 'Mesa de jantar', 'pendente', '2027-02-01'),
(3, 'Portas de quartos (12un)', 'concluida', '2026-12-20');

INSERT INTO encomenda_materiais VALUES
(1, 2, 6.5, 22.50), (1, 3, 8, 3.20),
(2, 1, 2.2, 85.00), (2, 4, 1, 18.00),
(3, 2, 18, 22.50), (3, 3, 36, 3.20);