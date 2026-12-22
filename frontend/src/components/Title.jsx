import { useEffect, useRef } from 'react';

/** Titre de page : met à jour l'onglet et reçoit le focus, pour annoncer la page aux lecteurs d'écran. */
export default function Title({ children, tab = children }) {
  const ref = useRef(null);
  useEffect(() => {
    document.title = tab ? `${tab} | BabiPlay` : 'BabiPlay';
    ref.current.focus({ preventScroll: true });
  }, [tab]);
  return <h1 ref={ref} tabIndex={-1}>{children}</h1>;
}
