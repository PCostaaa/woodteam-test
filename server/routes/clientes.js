import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/', async (req, res, next) => {
    try {
        const [rows] = await pool.query('SELECT * FROM clientes ORDER BY nome');
        res.json(rows);
    } catch (err) {
        next(err);
    }
});

router.post('/', async (req, res, next) => {
    const { nome, email, telefone } = req.body;
    if (!nome) return res.status(400).json({ erro: 'O nome é obrigatório' });
    try {
        const [result] = await pool.execute(
            'INSERT INTO clientes (nome, email, telefone) VALUES (?, ?, ?)',
            [nome, email || null, telefone || null]
        );
        res.status(201).json({ id: result.insertId, nome, email, telefone });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Já existe um cliente com esse email'});
        }
        next(err);
    }
});

export default router;