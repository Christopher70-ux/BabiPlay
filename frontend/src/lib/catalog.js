export const PLATFORMS = ['PS3', 'PS4', 'PC'];
export const PLATFORM_COLORS = { PS3: '#c4161c', PS4: '#0a56c2', PC: '#17212b' };
export const CONDITIONS = { NEW: 'Neuf', USED: 'Occasion', DIGITAL: 'Numérique' };

/** 15000 → « 15 000 FCFA », avec des espaces insécables. */
export function formatPrice(amount, currency) {
  const value = Number(amount);
  const digits = Number.isInteger(value) ? 0 : 2;
  const text = value.toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${text} ${currency}`.replace(/\s/g, '\u00a0');
}

export function stockLabel(stock) {
  if (stock === 0) return 'En rupture';
  return stock <= 2 ? `Plus que ${stock} en stock` : 'En stock';
}

export const offerFor = (game, platform) => game.offers.find((o) => o.platform === platform);

/** L'offre montrée par défaut : la première en stock. */
export const mainOffer = (game) => game.offers.find((o) => o.stock > 0) ?? game.offers[0];

const cheapest = (game) => game.offers.reduce((a, b) => (b.price < a.price ? b : a));

const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const SORTS = {
  une: (a, b) => b.game.featured - a.game.featured,
  bas: (a, b) => a.offer.price - b.offer.price,
  haut: (a, b) => b.offer.price - a.offer.price,
  recent: (a, b) => (b.game.releaseYear ?? 0) - (a.game.releaseYear ?? 0),
  nom: (a, b) => a.game.title.localeCompare(b.game.title, 'fr'),
};

/** Filtre et trie les jeux. Renvoie, pour chacun, l'offre à montrer sur sa carte. */
export function searchGames(games, { platform, query = '', genre = '', sort = 'une', inStock = false }) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return games
    .filter((g) => !genre || g.genre === genre)
    .filter((g) => {
      const text = plain(`${g.title} ${g.studio ?? ''} ${g.genre}`);
      return words.every((w) => text.includes(w));
    })
    .map((game) => {
      // Un tri par prix sur toutes les plateformes montre l'offre la moins chère.
      const byPrice = sort === 'bas' || sort === 'haut';
      const sellable = inStock ? { ...game, offers: game.offers.filter((o) => o.stock > 0) } : game;
      if (sellable.offers.length === 0) return { game };
      const offer = platform ? offerFor(sellable, platform) : (byPrice ? cheapest : mainOffer)(sellable);
      return { game, offer };
    })
    .filter((item) => item.offer)
    .sort(SORTS[sort] ?? SORTS.une);
}
