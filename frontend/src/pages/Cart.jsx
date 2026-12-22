import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import Cover from '../components/Cover.jsx';
import Field from '../components/Field.jsx';
import Title from '../components/Title.jsx';
import { api } from '../lib/api.js';
import { cartTotal } from '../lib/cart.js';
import { useShop } from '../lib/shop.jsx';

export default function Cart() {
  const { items, setQuantity, emptyCart, reload, price } = useShop();
  const navigate = useNavigate();
  const form = useRef(null);
  const [customer, setCustomer] = useState({ customerName: '', phone: '', city: '', note: '' });
  const [failure, setFailure] = useState(null);
  const [sending, setSending] = useState(false);
  const errors = failure?.errors ?? {};

  if (items.length === 0) {
    return (
      <section className="b rien">
        <Title>Votre panier</Title>
        <p>Il est vide pour l'instant.</p>
        {failure && <p className="err" role="alert">{failure.message}</p>}
        <Link className="btn" to="/catalogue">Voir le catalogue</Link>
      </section>
    );
  }

  const input = (name) => ({ value: customer[name], onChange: (e) => setCustomer({ ...customer, [name]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setFailure(null);
    try {
      const lines = items.map((i) => ({ offerId: i.offer.id, quantity: i.quantity }));
      const order = await api.post('/orders', { ...customer, lines });
      navigate('/commande', { state: { order }, replace: true });
      emptyCart();
    } catch (error) {
      setFailure(error);
      setSending(false);
      if (error.status === 409) reload();
      setTimeout(() => form.current?.querySelector('[aria-invalid]')?.focus());
    }
  };

  return (
    <section className="b">
      <Title>Votre panier</Title>
      <div className="caisse">
        <div>
          <ul className="lignes">
            {items.map(({ game, offer, quantity }) => (
              <li key={offer.id}>
                <Cover game={game} platform={offer.platform} />
                <div>
                  <h2 className="mini"><Link to={`/jeu/${game.slug}?sur=${offer.platform}`}>{game.title}</Link></h2>
                  <span className="petit">{offer.platform} · {price(offer.price)} l'unité</span>
                  <div className="qte">
                    <button aria-label={`Enlever un exemplaire de ${game.title}`} disabled={quantity < 2} onClick={() => setQuantity(offer.id, quantity - 1)}>−</button>
                    <output>{quantity}</output>
                    <button aria-label={`Ajouter un exemplaire de ${game.title}`} disabled={quantity >= offer.stock} onClick={() => setQuantity(offer.id, quantity + 1)}>+</button>
                    <button className="lien" aria-label={`Retirer ${game.title}`} onClick={() => setQuantity(offer.id, 0)}>Retirer</button>
                  </div>
                </div>
                <span className="prix">{price(offer.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="total"><span>Total</span><b>{price(cartTotal(items))}</b></div>
          <p className="petit">Hors livraison éventuelle, à voir avec la boutique.</p>
        </div>

        <form ref={form} onSubmit={submit} noValidate>
          <h2>Votre commande</h2>
          <Field label="Nom" error={errors.customerName}><input autoComplete="name" maxLength={100} {...input('customerName')} /></Field>
          <Field label="Téléphone" error={errors.phone}><input type="tel" autoComplete="tel" maxLength={30} {...input('phone')} /></Field>
          <Field label="Ville et quartier" error={errors.city}><input autoComplete="address-level2" maxLength={120} {...input('city')} /></Field>
          <Field label="Remarque (facultatif)" error={errors.note}><textarea rows={3} maxLength={500} {...input('note')} /></Field>
          {failure && <p className="err" role="alert">{failure.message}</p>}
          <button className="btn" disabled={sending}>{sending ? 'Envoi…' : 'Envoyer ma commande'}</button>
          <p className="petit">Vous ne payez rien ici. Vos coordonnées servent seulement à la boutique, pour vous recontacter.</p>
        </form>
      </div>
    </section>
  );
}
