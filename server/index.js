import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { pool } from './db.js';
import clientesRouter from './routes/clientes.js';
import encomendasRouter from './routes/encomendas.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/clientes', clientesRouter);
app.use('/api/encomendas', encomendasRouter);

app.get('/api/materiais', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM materiais ORDER BY nome');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ erro: err.message });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API em http://localhost:${PORT}`));