import { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { useEncomendas } from '../context/useEncomendas';

const formVazio = { cliente_id: '', descricao: '', data_entrega: '' };
const linhaVazia = { material_id: '', quantidade: '' };

export default function EncomendaForm() {
    const { data: clientes } = useApi('/clientes');
    const { data: materiais } = useApi('/materiais');
    const { criarEncomenda } = useEncomendas();

    const [form, setForm] = useState(formVazio);
    const [linhas, setLinhas] = useState([linhaVazia]);
    const [erro, setErro] = useState(null);
    const [aEnviar, setAEnviar] = useState(false);

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function handleLinha(index, campo, valor) {
        setLinhas(linhas.map((l, i) => (i === index ? { ...l, [campo]: valor } : l)));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!form.cliente_id || !form.descricao.trim()) {
            setErro('Escolhe um cliente e escreve a descrição.');
            return;
        }
        setErro(null);
        setAEnviar(true);
        try {
            await criarEncomenda({
                ...form,
                cliente_id: Number(form.cliente_id),
                materiais: linhas
                    .filter((l) => l.material_id && l.quantidade)
                    .map((l) => ({ material_id: Number(l.material_id), quantidade: Number(l.quantidade) })),
            });
            setForm(formVazio);
            setLinhas([linhaVazia]);
        } catch (err) {
            setErro(err.message);
        } finally {
            setAEnviar(false);
        }
    }

    return (
        <form className='card form' onSubmit={handleSubmit}>
            <h2>Nova encomenda</h2>

            <label>
                Cliente
                <select name="cliente_id" value={form.cliente_id} onChange={handleChange}>
                    <option value="">- escolher -</option>
                    {clientes.map((c) => (
                        <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                </select>
            </label>

            <label>
                Descrição
                <input name='descricao' value={form.descricao} onChange={handleChange} />
            </label>

            <label>
                Data de entrega
                <input type='date' name='data_entrega' value={form.data_entrega} onChange={handleChange} />
            </label>

            <fieldset>
                <legend>Materiais</legend>
                {linhas.map((l, i) => (
                    <div className="form__linha" key={i}>
                        <select value={l.material_id} onChange={(e) => handleLinha(i, 'material_id', e.target.value)}>
                            <option value="">- material -</option>
                            {materiais.map((m) => (
                                <option key={m.id} value={m.id}>{m.nome} ({m.unidade})</option>
                            ))}
                        </select>
                        <input
                            type="number" min="0" step="0.1" placeholder="Qtd."
                            value={l.quantidade}
                            onChange={(e) => handleLinha(i, 'quantidade', e.target.value)}
                        />
                    </div>
                ))}
                <button type='button' className='btn btn--secundario' onClick={() => setLinhas([...linhas, linhaVazia])}>
                    + Material
                </button>
            </fieldset>

            {erro && <p className='form__erro'>{erro}</p>}
            <button className='btn' disabled={aEnviar}>
                {aEnviar ? 'A guardar...' : 'Criar encomenda'}
            </button>
        </form>
    );
}