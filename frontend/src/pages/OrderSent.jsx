import { Link, Navigate, useLocation } from 'react-router';
import Title from '../components/Title.jsx';
import { useShop } from '../lib/shop.jsx';

export default function OrderSent() {
  const { settings, price } = useShop();
  const order = useLocation().state?.order;
  if (!order) return <Navigate to="/catalogue" replace />;

  const message = [
    `Bonjour BabiPlay, je viens de passer la commande ${order.reference} :`,
    ...order.lines.map((l) => `${l.quantity} × ${l.title} (${l.platform})`),
    `Total : ${price(order.total)}`,
  ].join('\n');

  return (
    <section className="b recu">
      <Title tab="Commande envoyée">Commande envoyée, merci !</Title>
      <p>La boutique vous contactera au <b>{order.phone}</b> pour confirmer. Gardez votre référence :</p>
      <p className="reference">{order.reference}</p>
      <ul className="lignes">
        {order.lines.map((l) => (
          <li key={`${l.title}-${l.platform}`} className="sans-image">
            <span>{l.quantity} × {l.title} ({l.platform})</span>
            <span className="prix">{price(l.unitPrice * l.quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="total"><span>Total</span><b>{price(order.total)}</b></div>
      <div className="actes">
        {settings.whatsapp && (
          <a className="btn" target="_blank" rel="noopener" href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`}>Prévenir la boutique sur WhatsApp</a>
        )}
        <Link className="btn vide" to="/catalogue">Continuer mes achats</Link>
      </div>
    </section>
  );
}
