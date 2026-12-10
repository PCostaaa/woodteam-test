import { useEffect, useReducer, useCallback } from 'react';
import { api } from '../api';
import { EncomendasContext } from './context';

const initialState = { encomendas: [], loading: true, erro: null };

function reducer(state, action) {
    switch (action.type) {
        case 'carregado':
            return { ...state, encomendas: action.payload, loading: false, erro: null };
        case 'erro':
            return { ...state, loading: false, erro: action.payload };
        case 'estadoAlterado':
            return {
                ...state,
                encomendas: state.encomendas.map((e) =>
                e.id === action.payload.id ? { ...e, estado: action.payload.estado } : e),
            };
        case 'apagada':
            return { ...state, encomendas: state.encomendas.filter((e) => e.id !== action.payload) };
        default:
            throw new Error(`Ação desconhecida: ${action.type}`);
    }
}

export function EncomendasProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, initialState);

    const carregar = useCallback(async () => {
        try {
            dispatch({ type: 'carregado', payload: await api('/encomendas') });
        } catch (e) {
            dispatch({ type: 'erro', payload: e.message });
        }
    }, []);

    useEffect(() => {
        carregar();
    }, [carregar]);

    async function criarEncomenda(dados) {
        await api('/encomendas', { method: 'POST', body: dados });
        await carregar(); // RECARREGA PARA VIR COM NOME DO CLIENTE E TOTAL
    }

    async function mudarEstado(id, estado) {
        await api(`/encomendas/${id}/estado`, { method: 'PATCH', body: { estado } });
        dispatch({ type: 'estadoAlterado', payload: { id, estado } });
    }

    async function apagar(id) {
        await api(`/encomendas/${id}`, { method: 'DELETE' });
        dispatch({ type: 'apagada', payload: id });
    }

    return (
        <EncomendasContext.Provider value={{ ...state, criarEncomenda, mudarEstado, apagar }}>
        {children}
        </EncomendasContext.Provider>
    );
}