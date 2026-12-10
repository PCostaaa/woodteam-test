import { useApi } from '../hooks/useApi';

const euro = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });

export default function EncomendaDetalhe({ id, onFechar }) {
  const { data: enc, loading, erro } = useApi(`/encomendas/${id}`);

  if (loading) return <p>A carregar detalhe…</p>;
  if (erro) return <p className="form__erro">{erro}</p>;

  return (
    <div className="detalhe">
      <div className="lista__topo">
        <h3>{enc.descricao}</h3>
        <button className="btn btn--secundario" onClick={onFechar}>Fechar</button>
      </div>
      {enc.materiais.length === 0 ? (
        <p>Sem materiais associados.</p>
      ) : (
        <div className="tabela-scroll">
          <table className="tabela">
            <thead><tr><th>Material</th><th>Qtd.</th><th>Preço</th><th>Subtotal</th></tr></thead>
            <tbody>
              {enc.materiais.map((m) => (
                <tr key={m.nome}>
                  <td>{m.nome}</td>
                  <td>{Number(m.quantidade)} {m.unidade}</td>
                  <td>{euro.format(Number(m.preco_unitario))}</td>
                  <td>{euro.format(m.quantidade * m.preco_unitario)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}