import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound'; // Crée cette page si nécessaire
import Home from './pages/Home';
import Accueil from './pages/Accueil'
import Client from './pages/Client';
import Produit from './pages/Produit';
import Vente from './pages/Vente'
import ToutesVente from './pages/ToutesVentes'
import Livraison from './pages/Livraison';
import HistoriqueClient from './pages/HistoriqueClient';
import Caisse from './pages/Caisse';
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<NotFound />} /> {/* Page Not Found */}
        <Route path="/home" element={<Home />} />
        <Route path="accueil" element={<Accueil />} />
        <Route path="client" element={<Client />} />
        <Route path="produit" element={<Produit />} />
        <Route path="vente" element={<Vente />} />
        <Route path="toutevente" element={<ToutesVente />} />
       <Route path="livraison" element={<Livraison />} />
       <Route path="/historique-client/:clientId" element={<HistoriqueClient />} />
       <Route path="caisse" element={<Caisse />} />
      </Routes>
    </Router>
  );
}

export default App;
