import { expect, test } from 'vitest';
import { cartTotal, resolveCart, setQuantity } from './cart.js';
import { formatPrice, searchGames } from './catalog.js';

const games = [
  { title: 'Été 24', studio: 'EA', genre: 'Sport', featured: false, releaseYear: 2023, offers: [
    { id: 1, platform: 'PS3', price: 9000, stock: 0 }, { id: 2, platform: 'PS4', price: 7000, stock: 3 }] },
  { title: 'Tekken 7', studio: null, genre: 'Combat', featured: true, releaseYear: 2017, offers: [
    { id: 3, platform: 'PC', price: 8000, stock: 0 }] },
];
const titles = (filters) => searchGames(games, filters).map((i) => i.game.title);

test('la recherche ignore les accents et la casse', () => {
  expect(titles({ query: 'ete' })).toEqual(['Été 24']);
  expect(titles({ query: '7 TEKKEN' })).toEqual(['Tekken 7']);
});

test('les filtres se combinent', () => {
  expect(titles({})).toEqual(['Tekken 7', 'Été 24']);
  expect(titles({ platform: 'PS3' })).toEqual(['Été 24']);
  expect(titles({ platform: 'PS3', inStock: true })).toEqual([]);
  expect(titles({ inStock: true })).toEqual(['Été 24']);
  expect(titles({ sort: 'bas' })).toEqual(['Été 24', 'Tekken 7']);
});

test('la carte montre une offre en stock', () => {
  expect(searchGames(games, { query: 'ete' })[0].offer.id).toBe(2);
});

test('le panier suit le catalogue', () => {
  const items = resolveCart([{ offerId: 2, quantity: 9 }, { offerId: 3, quantity: 1 }, { offerId: 99, quantity: 1 }], games);
  expect(items.map((i) => [i.offer.id, i.quantity])).toEqual([[2, 3]]);
  expect(cartTotal(items)).toBe(21000);
});

test('les quantités du panier', () => {
  const lines = setQuantity([], 2, 1);
  expect(setQuantity(lines, 2, 4)).toEqual([{ offerId: 2, quantity: 4 }]);
  expect(setQuantity(lines, 2, 0)).toEqual([]);
});

test('les prix', () => {
  expect(formatPrice(15000, 'FCFA')).toBe('15\u00a0000\u00a0FCFA');
  expect(formatPrice(12.5, '€')).toBe('12,50\u00a0€');
});
