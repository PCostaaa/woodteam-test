-- 1. LISTAR ENCOMENDAS COM O NOME DO CLIENTE
SELECT e.id, e.descricao, e.estado, c.nome AS cliente
FROM encomendas e
JOIN clientes c ON c.id = e.cliente_id
ORDER BY e.data_entrega;

-- 2. VALOR TOTAL DE CADA ENCOMENDA
SELECT e.id, e.descricao,
    SUM(em.quantidade * em.preco_unitario) AS total
FROM encomendas e
JOIN encomenda_materiais em ON em.encomenda_id = e.id
GROUP BY e.id, e.descricao;

-- 3. CLIENTES QUE NÃO TÊM ENCOMENDAS
SELECT c.nome
FROM clientes c
LEFT JOIN encomendas e ON e.cliente_id = c.id
WHERE e.id IS NULL;

-- 4. NÚMERO DE ENCOMENDAS POR ESTADO
SELECT estado, COUNT(*) AS total
FROM encomendas
GROUP BY estado;

-- 5. MATERIAIS COM STOCK MENOR QUE 50
SELECT nome, stock, unidade FROM materiais WHERE stock < 50;