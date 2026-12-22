const KEY = 'babiplay-panier';

export function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved.filter((l) => Number.isInteger(l?.offerId) && l.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function saveCart(lines) {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Navigation privée ou stockage plein : le panier vit jusqu'à la fermeture de la page.
  }
}

/** Associe le panier au catalogue actuel : les jeux disparus sont retirés, les quantités limitées au stock. */
export function resolveCart(lines, games) {
  const offers = new Map(games.flatMap((game) => game.offers.map((offer) => [offer.id, { game, offer }])));
  return lines.flatMap(({ offerId, quantity }) => {
    const found = offers.get(offerId);
    if (!found || found.offer.stock === 0) return [];
    return [{ ...found, quantity: Math.min(Math.floor(quantity), found.offer.stock) }];
  });
}

export const cartTotal = (items) => items.reduce((sum, i) => sum + i.offer.price * i.quantity, 0);

export function setQuantity(lines, offerId, quantity) {
  if (quantity <= 0) return lines.filter((l) => l.offerId !== offerId);
  if (lines.some((l) => l.offerId === offerId)) {
    return lines.map((l) => (l.offerId === offerId ? { offerId, quantity } : l));
  }
  return [...lines, { offerId, quantity }];
}
