import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import Layout from './components/Layout.jsx';
import { ShopProvider } from './lib/shop.jsx';
import Cart from './pages/Cart.jsx';
import Catalogue from './pages/Catalogue.jsx';
import GamePage from './pages/GamePage.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import OrderSent from './pages/OrderSent.jsx';
import Services from './pages/Services.jsx';

// Le backoffice est chargé à part : les visiteurs ne le téléchargent pas.
const Admin = lazy(() => import('./admin/Admin.jsx'));

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <Routes>
      <Route path="/admin/*" element={<Suspense fallback={<p className="b">Chargement…</p>}><Admin /></Suspense>} />
      <Route element={<ShopProvider><Layout /></ShopProvider>}>
        <Route index element={<Home />} />
        <Route path="/ps3" element={<Catalogue key="PS3" platform="PS3" />} />
        <Route path="/ps4" element={<Catalogue key="PS4" platform="PS4" />} />
        <Route path="/pc" element={<Catalogue key="PC" platform="PC" />} />
        <Route path="/catalogue" element={<Catalogue key="all" />} />
        <Route path="/services" element={<Services />} />
        <Route path="/jeu/:slug" element={<GamePage />} />
        <Route path="/panier" element={<Cart />} />
        <Route path="/commande" element={<OrderSent />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
