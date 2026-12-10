import { useState } from 'react';
import { EncomendasProvider } from './context/EncomendasContext';
import EncomendaForm from './components/EncomendaForm';
import EncomendaLista from './components/EncomendaLista';
import Clientes from './components/Clientes';

export default function App() {
  const [pagina, setPagina] = useState('encomendas');

  return (
    <EncomendasProvider>
      <header className="topo">
        <h1 className='topo__logo' onClick={() => setPagina('encomendas')}>Woodteam ERP</h1>
        <nav className="topo__nav">
          <button className={pagina === 'encomendas' ? 'ativo' : ''} onClick={() => setPagina('encomendas')}>Encomendas</button>
          <button className={pagina === 'clientes' ? 'ativo' : ''} onClick={() => setPagina('clientes')}>Clientes</button>
        </nav>
      </header>
      <main className="layout">
        {pagina === 'encomendas' ? (
          <>
            <EncomendaForm />
            <EncomendaLista />
          </>
        ) : (
          <Clientes />
        )}
      </main>
    </EncomendasProvider>
  );
}