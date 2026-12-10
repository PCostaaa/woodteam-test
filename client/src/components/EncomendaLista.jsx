import { useMemo, useState } from 'react';
import { useEncomendas } from '../context/useEncomendas';
import EncomendaDetalhe from './EncomendaDetalhe';

const ESTADOS = {
    pendente: 'Pendente',
    em_producao: 'Em produção',
    concluida: 'Concluída',
    entregue: 'Entregue',
};
const euro = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR'});

export default function EncomendaLista() {
    const { encomendas, loading, erro, mudarEstado, apagar } = useEncomendas();
    const [filtro, setFiltro] = useState('todas');
    const [erroAcao, setErroAcao] = useState(null);
    const [selecionada, setSelecionada] = useState(null);

    const visiveis = useMemo(
        () => (filtro === 'todas' ? encomendas : encomendas.filter((e) => e.estado === filtro)),
        [encomendas, filtro]
    );
    const totalGeral = visiveis.reduce((soma, e) => soma + Number(e.total), 0);

    async function handleApagar(encomenda) {
        if (!window.confirm(`Apagar "${encomenda.descricao}"?`)) return;
        try {
            setErroAcao(null);
            await apagar(encomenda.id);
            if (selecionada === encomenda.id) setSelecionada(null);
        } catch (err) {
            setErroAcao(err.message);
        }
    }

    async function handleEstado(id, estado) {
        try {
            setErroAcao(null);
            await mudarEstado(id, estado);
        } catch (err) {
            setErroAcao(err.message);
        }
    }

    if (loading) return <p>A carregar...</p>
    if (erro) return <p className="form__erro">{erro}</p>;

    return (
        <section className="card">
            <div className="lista__topo">
                <h2>Encomendas ({visiveis.length})</h2>
                <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
                    <option value="todas">Todas</option>
                    {Object.entries(ESTADOS).map(([valor, label]) => (
                        <option key={valor} value={valor}>{label}</option>
                    ))}
                </select>
            </div>

            {erroAcao && <p className="form__erro">{erroAcao}</p>}

            <table className="tabela tabela--cards">
                <thead>
                    <tr>
                        <th>Descrição</th><th>Cliente</th><th>Entrega</th><th>Estado</th><th>Total</th><th></th>
                    </tr>
                </thead>
                <tbody>
                    {visiveis.map((e) => (
                        <tr key={e.id}>
                            <td data-label="Descrição">
                                <button className="link" onClick={() => setSelecionada(e.id)}>
                                    {e.descricao}
                                </button>
                            </td>
                            <td data-label="Cliente">{e.cliente}</td>
                            <td data-label="Entrega">{e.data_entrega ? new Date(e.data_entrega).toLocaleDateString('pt-PT') : '-'}</td>
                            <td data-label="Estado">
                                <select
                                    className={`estado estado--${e.estado}`}
                                    value={e.estado}
                                    onChange={(ev) => handleEstado(e.id, ev.target.value)}
                                >
                                    {Object.entries(ESTADOS).map(([valor, label]) => (
                                        <option key={valor} value={valor}>{label}</option>
                                    ))}
                                </select>
                            </td>
                            <td data-label="Total">{euro.format(Number(e.total))}</td>
                            <td>
                                <button className="btn btn--perigo" onClick={() => handleApagar(e)}>Apagar</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <p className="lista__total">Total: <strong>{euro.format(totalGeral)}</strong></p>

            {selecionada && (
                <EncomendaDetalhe
                    key={selecionada}
                    id={selecionada}
                    onFechar={() => setSelecionada(null)}
                />
            )}
        </section>
    );
}