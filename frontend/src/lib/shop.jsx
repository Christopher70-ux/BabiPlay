import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api.js';
import { loadCart, resolveCart, saveCart, setQuantity } from './cart.js';
import { formatPrice } from './catalog.js';

const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);

/** Catalogue, réglages et panier, partagés par toutes les pages publiques. */
export function ShopProvider({ children }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [lines, setLines] = useState(loadCart);
  const [notice, setNotice] = useState(null);
  const timer = useRef();

  const reload = useCallback(async () => {
    setError(null);
    try {
      const [games, settings] = await Promise.all([api.get('/games'), api.get('/settings')]);
      setData({ games, settings });
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);
  useEffect(() => saveCart(lines), [lines]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const items = useMemo(() => (data ? resolveCart(lines, data.games) : []), [lines, data]);

  const notify = (message) => {
    setNotice(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(null), 4500);
  };

  const addToCart = (game, offer) => {
    const inCart = items.find((i) => i.offer.id === offer.id)?.quantity ?? 0;
    if (inCart >= offer.stock) {
      notify(`Stock maximum atteint pour ce jeu (${offer.stock}).`);
      return;
    }
    setLines(setQuantity(lines, offer.id, inCart + 1));
    notify(`${game.title} (${offer.platform}) ajouté.`);
  };

  const value = {
    games: data?.games,
    settings: data?.settings,
    error,
    reload,
    items,
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    addToCart,
    setQuantity: (offerId, quantity) => setLines(setQuantity(lines, offerId, quantity)),
    emptyCart: () => setLines([]),
    notice,
    dismissNotice: () => setNotice(null),
    price: (amount) => formatPrice(amount, data.settings.currency),
  };
  return <ShopContext value={value}>{children}</ShopContext>;
}
