import { useState, useEffect } from 'react';
import { api } from '../api';

export function useApi(path) {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState(null);
    const [versao, setVersao] = useState(0);

    useEffect(() => {
        let ativo = true;
        api(path)
            .then((d) => ativo && setData(d))
            .catch((e) => ativo && setErro(e.message))
            .finally(() => ativo && setLoading(false));
        return () => {
            ativo = false;
        };
    }, [path, versao]);

    const recarregar = () => setVersao((v) => v + 1);

    return { data, loading, erro, recarregar };
}