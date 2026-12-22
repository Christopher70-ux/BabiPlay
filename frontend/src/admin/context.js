import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);

/** Lit une adresse de l'API : { data, error, reload }. Une réponse arrivée trop tard est ignorée. */
export function useApi(path) {
  const { explain } = useAdmin();
  const [state, setState] = useState({});
  const [round, setRound] = useState(0);
  useEffect(() => {
    let current = true;
    api.get(path).then(
      (data) => current && setState({ data }),
      (e) => current && setState({ error: explain(e).message }),
    );
    return () => { current = false; };
  }, [path, round, explain]);
  const reload = useCallback(() => setRound((r) => r + 1), []);
  return { ...state, reload };
}
