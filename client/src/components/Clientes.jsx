import { useState } from 'react';
import { api } from '../api';
import { useApi } from '../hooks/useApi';

const vazio = { nome: '', email: '', telefone: '' };

export default function Clientes() {
  const { data: clientes, loading, recarregar } = useApi('/clientes');
  const [form, setForm] = useState(vazio);
  const [erro, setErro] = useState(null);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.nome.trim()) return setErro('O nome é obrigatório.');
    try {
      await api('/clientes', { method: 'POST', body: form });
      setForm(vazio);
      setErro(null);
      recarregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <>
      <form className="card form" onSubmit={handleSubmit}>
        <h2>Novo cliente</h2>
        <label>Nome<input name="nome" value={form.nome} onChange={handleChange} /></label>
        <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} /></label>
        <label>Telefone<input name="telefone" value={form.telefone} onChange={handleChange} /></label>
        {erro && <p className="form__erro">{erro}</p>}
        <button className="btn">Criar cliente</button>
      </form>

      <section className="card">
        <h2>Clientes ({clientes.length})</h2>
        {loading ? <p>A carregar…</p> : (
          <div className="tabela-scroll">
            <table className="tabela">
              <thead><tr><th>Nome</th><th>Email</th><th>Telefone</th></tr></thead>
              <tbody>
                {clientes.map((c) => (
                  <tr key={c.id}><td>{c.nome}</td><td>{c.email || '—'}</td><td>{c.telefone || '—'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}