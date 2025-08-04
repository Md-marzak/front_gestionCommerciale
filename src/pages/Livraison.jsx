import { useEffect, useState } from 'react';
import axios from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaTruck, FaCalendarAlt, FaHome, FaUser, 
  FaShoppingCart, FaBox, FaFileInvoice, 
  FaMoneyBillWave, FaSignOutAlt, FaPlus,
  FaEdit, FaTrash, FaHistory
} from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function Livraison() {
  const [ventesLivrees, setVentesLivrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await axios.get('/auth/profile', { withCredentials: true });
        setUser(profileRes.data);
        await fetchVentesLivrees();
      } catch (error) {
        navigate('/login');
      }
    };
    fetchData();
  }, [navigate]);

  const fetchVentesLivrees = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/sales/livraisons', {
        withCredentials: true
      });
      setVentesLivrees(res.data);
    } catch (err) {
      console.error("Erreur chargement livraisons:", err);
      Swal.fire('Erreur', 'Impossible de charger les livraisons', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.get('/auth/logout', { withCredentials: true });
      navigate('/login');
    } catch (err) {
      console.error('Erreur déconnexion:', err);
      Swal.fire('Erreur', 'Échec de la déconnexion', 'error');
    }
  };

  const formatCurrency = (value) => {
    const num = Number(value);
    return isNaN(num) ? '0.00 DH' : num.toLocaleString('fr-FR', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    }) + ' DH';
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-3 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center space-x-2">
          <FaShoppingCart className="text-indigo-600 text-xl" />
          <span className="text-xl font-bold text-gray-800">Gestion Commerciale</span>
        </div>
        
        <div className="hidden md:flex space-x-1">
          <NavLink to="/accueil" icon={<FaHome />} text="Accueil" />
          <NavLink to="/client" icon={<FaUser />} text="Clients" />
          
          <NavLink to="/vente" icon={<FaShoppingCart />} text="Ventes" />
          <NavLink to="/produit" icon={<FaBox />} text="Produits" />
          <NavLink to="/toutevente" icon={<FaFileInvoice />} text="Factures" />
          <NavLink to="/livraisons" icon={<FaTruck />} text="Livraisons" active />
          {(user.role === 'admin' || user.role === 'caissier') && (
            <NavLink to="/caisse" icon={<FaMoneyBillWave />} text="Caisse" />
          )}
        </div>
        
        <button
          onClick={handleLogout}
          className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition font-medium"
        >
          <FaSignOutAlt />
          <span>Déconnexion</span>
        </button>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-3">
          <FaTruck className="text-indigo-500" />
          <span>Historique des Livraisons</span>
        </h1>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            {ventesLivrees.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <TableHeader>Commande</TableHeader>
                      <TableHeader>Client</TableHeader>
                      <TableHeader>Produits</TableHeader>
                      <TableHeader>
                        <FaCalendarAlt className="inline mr-1" />
                        Date Livraison
                      </TableHeader>
                      <TableHeader align="right">Montant</TableHeader>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {ventesLivrees.map(vente => (
                      <tr key={vente.id} className="hover:bg-gray-50 transition">
                        <TableCell>#{vente.id}</TableCell>
                        <TableCell>
                          <Link 
                            to={`/client/${vente.client?.id}`}
                            className="text-indigo-600 hover:underline"
                          >
                            {vente.client?.nom || 'Non spécifié'}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <ul className="list-disc pl-5 space-y-1">
                            {vente.items?.map(item => (
                              <li key={item.id} className="text-sm">
                                {item.product?.designation}
                                <span className="text-gray-500 ml-1">(x{item.quantity})</span>
                              </li>
                            ))}
                          </ul>
                        </TableCell>
                        <TableCell>
                          {vente.bonsLivraison?.[0]?.dateLivraison ? 
                            new Date(vente.bonsLivraison[0].dateLivraison).toLocaleDateString('fr-FR') : 
                            'N/A'}
                        </TableCell>
                        <TableCell align="right" className="font-medium">
                          {formatCurrency(vente.totalTTC)}
                        </TableCell>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center">
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <FaTruck className="text-gray-400 text-2xl" />
                </div>
                <h3 className="text-lg font-medium text-gray-700">Aucune livraison enregistrée</h3>
                <p className="text-gray-500 mt-1">Les livraisons validées apparaîtront ici</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Composants réutilisables
const NavLink = ({ to, icon, text, active = false }) => (
  <Link
    to={to}
    className={`flex items-center space-x-2 px-3 py-2 rounded-md transition ${active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
  >
    {icon}
    <span>{text}</span>
  </Link>
);

const TableHeader = ({ children, align = 'left' }) => (
  <th className={`px-6 py-3 text-${align} text-xs font-medium text-gray-500 uppercase tracking-wider`}>
    {children}
  </th>
);

const TableCell = ({ children, align = 'left' }) => (
  <td className={`px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-${align}`}>
    {children}
  </td>
);