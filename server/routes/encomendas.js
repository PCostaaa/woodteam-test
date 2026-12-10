import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();
const ESTADOS = ['pendente', 'em_producao', 'concluida', 'entregue'];

// Lista com JOIN ao cliente e total calculado
router.get('/', async (req, res, next) => {
  const { estado } = req.query;
  const params = [];
  let where = '';

  if (estado) {
    if (!ESTADOS.includes(estado)) {
      return res.status(400).json({ erro: 'Estado inválido' });
    }
    where = 'WHERE e.estado = ?';
    params.push(estado);
  }

  try {
    const [rows] = await pool.query(
      `SELECT e.id, e.descricao, e.estado, e.data_entrega,
              c.nome AS cliente,
              COALESCE(SUM(em.quantidade * em.preco_unitario), 0) AS total
       FROM encomendas e
       JOIN clientes c ON c.id = e.cliente_id
       LEFT JOIN encomenda_materiais em ON em.encomenda_id = e.id
       ${where}
       GROUP BY e.id, c.nome
       ORDER BY e.data_entrega`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Encomenda detalhada com os materiais
router.get('/:id', async(req, res, next) => {
    try {
        const [[encomenda]] = await pool.execute(
            'SELECT e.*, c.nome AS cliente FROM encomendas e JOIN clientes c ON c.id = e.cliente_id WHERE e.id = ?',
            [req.params.id]
        );
        if (!encomenda) return res.status(404).json({ erro: 'Não encontrada' });

        const [materiais] = await pool.execute(`
            SELECT m.nome, m.unidade, em.quantidade, em.preco_unitario
            FROM encomenda_materiais em
            JOIN materiais m ON m.id = em.material_id
            WHERE em.encomenda_id = ?`, [req.params.id]);

        res.json({ ...encomenda, materiais });
    } catch (err) {
        next(err);
    }
});

// CRIAR NOVA ENCOMENDA + LINHAS DE MATERIAL NUMA TRANSAÇÃO
router.post('/', async (req, res, next) => {
    const { cliente_id, descricao, data_entrega, materiais = [] } = req.body;
    if (!cliente_id || !descricao) {
        return res.status(400).json({ erro: 'cliente_id e descricao são obrigatórios' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [result] = await conn.execute(
            'INSERT INTO encomendas (cliente_id, descricao, data_entrega) VALUES (?, ?, ?)',
            [cliente_id, descricao, data_entrega || null]
        );
        const encomendaId = result.insertId;

        for (const m of materiais) {
            const [[mat]] = await conn.execute(
                'SELECT preco_unitario FROM materiais WHERE id = ?', [m.material_id]
            );
            if (!mat) throw new Error(`Material ${m.material_id} não existe`);

            await conn.execute(
                `INSERT INTO encomenda_materiais
                    (encomenda_id, material_id, quantidade, preco_unitario)
                VALUES (?, ?, ?, ?)`,
                [encomendaId, m.material_id, m.quantidade, mat.preco_unitario]
            );
        }

        await conn.commit();
        res.status(201).json({ id: encomendaId });
    } catch (err) {
        await conn.rollback(); // NADA FICA GRAVADO A MEIO DA TRANSAÇÃO SE DER ERRO
        next(err);
    } finally {
        conn.release(); // DECOLVE A CONEXÃO AO POOL PARA OUTRAS REQUISIÇÕES
    }
});

// MUDAR O ESTADO DA ENCOMENDA
router.patch('/:id/estado', async (req, res, next) => {
    const { estado } = req.body;
    if (!ESTADOS.includes(estado)) {
        return res.status(400).json({ erro: 'Estado inválido' });
    }
    try {
        const [result] = await pool.execute(
            'UPDATE encomendas SET estado = ? WHERE id = ?', [estado, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ erro: 'Não encontrada' });
        res.json({ id: Number(req.params.id), estado });
    } catch (err) {
        next(err);
    }
});

router.delete('/:id', async (req, res, next) => {
    try {
        await pool.execute('DELETE FROM encomendas WHERE id = ?', [req.params.id]);
        res.status(204).end();
    } catch (err) {
        next(err);
    }
});

export default router;