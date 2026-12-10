import { useContext } from 'react';
import { EncomendasContext } from './context';

// CUSTOM HOOK PARA CONSUMIR O CONTEXT COM SEGURANÇA
export function useEncomendas() {
    const ctx = useContext(EncomendasContext);
    if (!ctx) throw new Error('useEncomendas tem de estar dentro de EncomendasProvider');
    return ctx;
}