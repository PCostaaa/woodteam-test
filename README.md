# Woodteam ERP (mini)

Mini-ERP de encomendas para uma marcenaria, feito como exercício de preparação.

**Stack:** React (Hooks, Context API, useReducer) · SASS · Node.js + Express · MySQL

## Funcionalidades
- Clientes, materiais e encomendas (relações 1:N e N:N)
- Criação de encomendas com transação (commit/rollback)
- Alteração de estado, filtros e totais calculados em SQL

## Como correr
1. Executar `server/schema.sql` no MySQL
2. `cd server` → copiar `.env.example` para `.env` → `npm install` → `npm run dev`
3. `cd client` → `npm install` → `npm run dev`
