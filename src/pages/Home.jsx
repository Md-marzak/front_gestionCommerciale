import { useEffect, useState } from 'react';
import axios from '../services/api';
import { useNavigate,Link } from 'react-router-dom';


export default function Home() {
  const [user, setUser] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/auth/profile', { withCredentials: true })
      .then(res => setUser(res.data))
      .catch(() => navigate('/login'));
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await axios.get('/auth/logout', {}, { withCredentials: true });
      navigate('/login');
    } catch (err) {
      console.error('Erreur lors de la déconnexion');
    }
  };

  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-indigo-200">
      {/* Navbar */}
      <nav className="bg-white shadow-md px-6 py-4 flex justify-between items-center relative">
        <div className="text-xl font-bold text-indigo-600">Tableau de Bord</div>

        <div className="hidden md:flex space-x-6 text-gray-700">
        <Link to="/accueil" className="hover:text-indigo-600">Accueil</Link>
        <Link to="/client" className="hover:text-indigo-600">Clients</Link>
       <Link to="/vente" className="hover:text-indigo-600">Ventes</Link>
        <Link to="/produit" className="hover:text-indigo-600">Produits</Link>
        <Link to="/toutevente" className="hover:text-indigo-600">Les Factures</Link>
        </div>

        <div className="hidden md:block">
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
          >
            Déconnexion
          </button>
        </div>

    
       

      
        
      </nav>

      {/* Contenu principal */}
      <main className="p-6">
        <div className="bg-white rounded-xl shadow p-8 max-w-3xl mx-auto">
          {user ? (
            <>
              <h2 className="text-2xl font-semibold text-gray-800">
                Bienvenue, {user.Nomuser} 👋
              </h2>
              <p className="mt-2 text-gray-600">
                Vous êtes connecté en tant que <strong>{user.role}</strong>.
              </p>
            </>
          ) : (
            <p className="text-gray-500">Chargement...</p>
          )}
        </div>
      </main>
    </div>
  );
}
