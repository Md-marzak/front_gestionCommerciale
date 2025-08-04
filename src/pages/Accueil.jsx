import { useEffect, useState } from 'react';
import axios from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { 
  FaUserTie, FaCashRegister, FaUsers, FaBox, 
  FaExclamationTriangle, FaArrowRight, FaChartLine,
  FaTruck, FaCheckCircle, FaShippingFast, FaMoneyBillWave,
  FaHome, FaShoppingCart, FaFileInvoice, FaSignOutAlt,
  FaCalendarDay, FaDollarSign
} from 'react-icons/fa';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function Accueil() {
  // États
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rapport, setRapport] = useState([]);
  const [monthlyGoals, setMonthlyGoals] = useState([]);
  const [currentGoal, setCurrentGoal] = useState(null);
  const [monthlyProgress, setMonthlyProgress] = useState(null);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [newGoal, setNewGoal] = useState({ month: '', amount: '' });
  const [ventes, setVentes] = useState([]);
  const [recentSales, setRecentSales] = useState([]);
  const [loadingVentes, setLoadingVentes] = useState(false);
  const navigate = useNavigate();

  // Constantes
  const LOW_STOCK_THRESHOLD = 5;

  // Chargement des données
  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await axios.get('/auth/profile', { withCredentials: true });
        setUser(profileRes.data);
        
        if (profileRes.data.role === 'admin') {
          await Promise.all([
            fetchStats(),
            fetchAllProducts(),
            fetchRapport(),
            fetchMonthlyGoals(),
            fetchMonthlyProgress(),
            fetchVentesALivrer(),
            fetchRecentSales()
          ]);
        } else if (profileRes.data.role === 'vendeur') {
          await Promise.all([
            fetchVendorGoal(),
            fetchMonthlyProgress(),
            fetchRecentSales(),
            fetchRapport(),
          ]);
        } else if (profileRes.data.role === 'magasinier') {
          await Promise.all([
            fetchAllProducts(),
            fetchVentesALivrer()
          ]);
        } else if (profileRes.data.role === 'caissier') {
          await Promise.all([
            fetchRecentSales(),
            fetchStats()
          ]);
        }
      } catch (error) {
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  // Fonctions de récupération des données
  const fetchVentesALivrer = async () => {
    setLoadingVentes(true);
    try {
      const res = await axios.get('/sales/a-livrer', { withCredentials: true });
      setVentes(res.data);
    } catch (err) {
      console.error("Erreur chargement des ventes:", err);
      MySwal.fire('Erreur', 'Impossible de charger les ventes à livrer', 'error');
    } finally {
      setLoadingVentes(false);
    }
  };

  const fetchRecentSales = async () => {
    try {
      const res = await axios.get('/dashboard/recent-sales', { withCredentials: true });
      setRecentSales(res.data);
    } catch (err) {
      console.error("Erreur chargement des ventes récentes:", err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get('/dashboard/stats', { withCredentials: true });
      setStats(res.data);
    } catch (err) {
      console.error('Erreur statistiques:', err);
      MySwal.fire('Erreur', 'Impossible de charger les statistiques', 'error');
    }
  };

  const fetchAllProducts = async () => {
    try {
      const res = await axios.get('/products', { withCredentials: true });
      setProducts(res.data);
    } catch (err) {
      console.error('Erreur produits:', err);
    }
  };

  const fetchRapport = async () => {
    try {
      const res = await axios.get('/dashboard/rapport-produits-vendus', { withCredentials: true });
      setRapport(res.data);
    } catch (err) {
      console.error('Erreur rapport:', err);
    }
  };

  const fetchMonthlyGoals = async () => {
    try {
      const res = await axios.get('/monthly-goals', { withCredentials: true });
      setMonthlyGoals(res.data);
    } catch (err) {
      console.error('Erreur objectifs:', err);
      MySwal.fire('Erreur', 'Impossible de charger les objectifs', 'error');
    }
  };

  const fetchVendorGoal = async () => {
    try {
      const res = await axios.get('/monthly-goals/current', { withCredentials: true });
      setCurrentGoal(res.data);
    } catch (err) {
      console.error('Erreur objectif vendeur:', err);
      setCurrentGoal(null);
    }
  };

  const fetchMonthlyProgress = async () => {
    try {
      const res = await axios.get('/sales/monthly-progress', { withCredentials: true });
      setMonthlyProgress(res.data);
    } catch (err) {
      console.error('Erreur progression:', err);
      setMonthlyProgress(null);
    }
  };

  // Fonctions métiers
  const validerLivraison = async (venteId) => {
    try {
      const { value: confirm } = await MySwal.fire({
        title: 'Confirmer la livraison',
        text: 'Cette action créera un bon de livraison',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Confirmer',
        cancelButtonText: 'Annuler'
      });

      if (confirm) {
        await axios.post('/bons-livraison', {
          saleId: venteId,
          dateLivraison: new Date().toISOString(),
          estLivree: true
        }, { withCredentials: true });

        MySwal.fire('Succès', 'Livraison validée avec succès', 'success');
        fetchVentesALivrer();
      }
    } catch (err) {
      MySwal.fire('Erreur', err.response?.data?.message || 'Erreur lors de la validation', 'error');
    }
  };

  const handleAddGoal = async () => {
    if (!newGoal.month || !newGoal.amount) {
      MySwal.fire('Erreur', 'Veuillez remplir tous les champs', 'error');
      return;
    }

    try {
      await axios.post('/monthly-goals', {
        month: newGoal.month,
        targetAmount: Number(newGoal.amount)
      }, { withCredentials: true });
      
      setShowGoalModal(false);
      setNewGoal({ month: '', amount: '' });
      await fetchMonthlyGoals();
      MySwal.fire('Succès', 'Objectif ajouté', 'success');
    } catch (err) {
      MySwal.fire('Erreur', err.response?.data?.message || 'Erreur ajout objectif', 'error');
    }
  };

  const handleLogout = async () => {
    try {
      await axios.get('/auth/logout', { withCredentials: true });
      navigate('/login');
    } catch (err) {
      console.error('Erreur déconnexion:', err);
    }
  };

  // Fonctions utilitaires
  const formatCurrency = (value) => {
    const num = Number(value);
    return isNaN(num) ? '0.00 DH' : 
      num.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DH';
  };

  const calculateProgress = (current, target) => {
    const currentNum = Number(current) || 0;
    const targetNum = Number(target) || 1;
    return Math.min(Math.round((currentNum / targetNum) * 100), 100);
  };

  const lowStockProducts = products.filter(p => p.quantity < LOW_STOCK_THRESHOLD);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="pl-64 min-h-screen bg-gray-100">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 left-0 h-screen w-64 bg-gradient-to-b from-indigo-800 to-indigo-600 text-white p-6 flex flex-col justify-between rounded-r-3xl shadow-lg z-50"
      >
        <div>
        <div className="text-3xl font-extrabold mb-10 tracking-wider text-center">
            🍦 <span className="text-yellow-300">GlacePro</span>
          </div>

          <nav className="space-y-4 text-base font-medium">
            <Link to="/accueil" className="flex items-center gap-3 py-2 px-3 rounded-lg bg-indigo-500 text-yellow-200">
              🏠 Accueil
            </Link>
            
            {/* Liens pour Admin */}
            {user?.role === 'admin' && (
              <>
                <Link to="/client" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  👥 Clients
                </Link>
                <Link to="/vente" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  <FaShoppingCart /> Ventes
                </Link>
                
                <Link to="/produit" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  📦 Produits
                </Link>
                <Link to="/caisse" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  <FaMoneyBillWave /> Caisse
                </Link>
                <Link to="/livraison" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  <FaTruck /> Livraisons
                </Link>
                <Link to="/toutevente" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  🧾 Factures
                </Link>
              </>
            )}
            
            {/* Liens pour Caissier */}
            {user?.role === 'caissier' && (
              <>
              <Link to="/client" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  👥 Clients
                </Link>
                <Link to="/produit" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  📦 Produits
                </Link>
                <Link to="/caisse" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  <FaMoneyBillWave /> Caisse
                </Link>
                <Link to="/toutevente" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  🧾 Factures
                </Link>
              </>
            )}
            
            {/* Liens pour Vendeur */}
            {user?.role === 'vendeur' && (
              <>
                <Link to="/client" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  👥 Clients
                </Link>
                <Link to="/vente" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  <FaShoppingCart /> Ventes
                </Link>
                <Link to="/produit" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  📦 Produits
                </Link>
                
                <Link to="/toutevente" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  🧾 Factures
                </Link>
              </>
            )}
            
            {/* Liens pour Magasinier */}
            {user?.role === 'magasinier' && (
              <>
                <Link to="/client" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  👥 Clients
                </Link>

                <Link to="/produit" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  📦 Produits
                </Link>

                <Link to="/livraison" className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-indigo-500 hover:text-yellow-200 transition duration-300">
                  <FaTruck /> Livraisons
                </Link>
              </>
            )}
          </nav>
        </div>

        <button 
          onClick={handleLogout} 
          className="bg-red-500 hover:bg-red-600 transition-all duration-300 px-4 py-2 rounded-xl font-semibold text-sm shadow-md"
        >
          🔓 Déconnexion
        </button>
      </motion.aside>

      {/* Contenu principal */}
      <main className="p-6">
        {/* En-tête avec bouton de caisse */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Tableau de bord</h1>
          {user?.role === 'caissier' && (
            <Link 
              to="/caisse" 
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
            >
              <FaMoneyBillWave /> Accéder à la Caisse
            </Link>
          )}
        </div>

        {/* Contenu spécifique au rôle */}
        {user?.role === 'magasinier' ? (
          <MagasinierContent 
            ventes={ventes} 
            loadingVentes={loadingVentes} 
            validerLivraison={validerLivraison} 
            formatCurrency={formatCurrency}
            lowStockProducts={lowStockProducts}
          />
        ) : user?.role === 'caissier' ? (
          <CaissierContent
            recentSales={recentSales}
            stats={stats}
            formatCurrency={formatCurrency}
          />
        ) : (
          <AdminVendeurContent 
            user={user}
            stats={stats}
            products={products}
            lowStockProducts={lowStockProducts}
            rapport={rapport}
            monthlyGoals={monthlyGoals}
            currentGoal={currentGoal}
            monthlyProgress={monthlyProgress}
            showGoalModal={showGoalModal}
            newGoal={newGoal}
            setNewGoal={setNewGoal}
            setShowGoalModal={setShowGoalModal}
            handleAddGoal={handleAddGoal}
            calculateProgress={calculateProgress}
            formatCurrency={formatCurrency}
          />
        )}
      </main>

      {/* Modale pour ajouter un objectif */}
      {showGoalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Nouvel Objectif</h3>
            
            <div className="mb-4">
              <label className="block mb-2">Mois</label>
              <input
                type="month"
                value={newGoal.month}
                onChange={(e) => setNewGoal({...newGoal, month: e.target.value})}
                className="w-full p-2 border rounded"
                min={`${new Date().getFullYear()}-01`}
              />
            </div>

            <div className="mb-4">
              <label className="block mb-2">Montant (DH)</label>
              <input
                type="number"
                value={newGoal.amount}
                onChange={(e) => setNewGoal({...newGoal, amount: e.target.value})}
                className="w-full p-2 border rounded"
                min="0"
                step="0.01"
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowGoalModal(false)}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                Annuler
              </button>
              <button
                onClick={handleAddGoal}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Sous-composant pour le contenu Caissier
function CaissierContent({ recentSales, stats, formatCurrency }) {
  return (
    <div className="space-y-6">
      {/* Section Statistiques */}
      {/* {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                <FaUsers className="text-xl" />
              </div>
              <div>
                <p className="text-gray-500">Clients aujourd'hui</p>
                <p className="text-2xl font-bold">{stats.clientsAujourdhui || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-full text-green-600">
                <FaShoppingCart className="text-xl" />
              </div>
              <div>
                <p className="text-gray-500">Ventes aujourd'hui</p>
                <p className="text-2xl font-bold">{stats.ventesAujourdhui || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-full text-purple-600">
                <FaDollarSign className="text-xl" />
              </div>
              <div>
                <p className="text-gray-500">CA aujourd'hui</p>
                <p className="text-2xl font-bold">{formatCurrency(stats.caAujourdhui || 0)}</p>
              </div>
            </div>
          </div>
        </div>
      )} */}

      {/* Section Ventes récentes */}
      <div className="bg-white p-6 rounded-xl shadow">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <FaCalendarDay className="text-blue-500" />
            <span>Ventes récentes</span>
          </h2>
          <Link 
            to="/toutevente" 
            className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            Voir toutes <FaArrowRight size={12} />
          </Link>
        </div>
        
        {recentSales.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b">
                  <th className="pb-3 font-medium text-gray-500">N° Facture</th>
                  <th className="pb-3 font-medium text-gray-500">Client</th>
                  <th className="pb-3 font-medium text-gray-500">Date</th>
                  <th className="pb-3 font-medium text-gray-500 text-right">Montant</th>
                  <th className="pb-3 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.map(vente => (
                  <tr key={vente.id} className="border-b hover:bg-gray-50">
                    <td className="py-4">#{vente.id}</td>
                    <td className="py-4">{vente.client?.nom || 'Non spécifié'}</td>
                    <td className="py-4">
                      {new Date(vente.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-4 text-right font-medium">
                      {formatCurrency(vente.totalTTC)}
                    </td>
                    <td className="py-4">
                      <Link 
                        to={`/toutevente`}
                        className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-sm"
                      >
                        <FaFileInvoice /> Détails
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10">
            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FaShoppingCart className="text-gray-400 text-3xl" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Aucune vente récente</h3>
            <p className="mt-1 text-gray-500">Aucune vente n'a été enregistrée aujourd'hui</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Sous-composant pour le contenu Magasinier
function MagasinierContent({ ventes, loadingVentes, validerLivraison, formatCurrency, lowStockProducts }) {
  return (
    <>
      {/* Section Produits en faible stock */}
      {lowStockProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-red-50 border-l-4 border-red-500 p-4 rounded"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-red-700">
              <FaExclamationTriangle />
              <h3 className="font-bold">Stock Faible ({lowStockProducts.length} produits)</h3>
            </div>
            <Link to="/produit" className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
              Voir tous <FaArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {lowStockProducts.slice(0, 3).map(product => (
              <div key={product.id} className="bg-white p-3 rounded shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{product.designation}</p>
                    <p className="text-sm">
                      Stock: <span className="font-semibold text-red-600">{product.quantity}</span>
                    </p>
                  </div>
                  <Link to="/produit" className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded transition">
                    Voir
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Section Commandes à livrer */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <FaShippingFast className="text-blue-500" /> Commandes à livrer
        </h2>
        
        {loadingVentes ? (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ventes.map((vente, index) => (
              <motion.div 
                key={vente.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                whileHover={{ y: -5 }}
                className="border rounded-lg overflow-hidden shadow-lg bg-white"
              >
                <div className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-bold text-gray-800">
                      Commande #{vente.id}
                    </h3>
                    <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                      À livrer
                    </span>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm text-gray-600">Client:</p>
                    <p className="font-medium">{vente.client?.nom || 'Non spécifié'}</p>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm text-gray-600">Produits:</p>
                    <ul className="space-y-1 mt-1">
                      {vente.items?.map(item => (
                        <li key={item.id} className="flex justify-between">
                          <span>
                            {item.product?.designation} (x{item.quantity})
                          </span>
                          <span className="font-medium">
                            {formatCurrency(item.product?.priceTTC * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-between items-center mt-4 pt-3 border-t">
                    <div>
                      <p className="text-sm text-gray-600">Total</p>
                      <p className="text-lg font-bold text-blue-600">
                        {formatCurrency(vente.totalTTC)}
                      </p>
                    </div>
                    <button
                      onClick={() => validerLivraison(vente.id)}
                      className="px-4 py-2 rounded-md flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700"
                    >
                      <FaCheckCircle />
                      Valider
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {ventes.length === 0 && !loadingVentes && (
          <div className="text-center py-10">
            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FaCheckCircle className="text-gray-400 text-3xl" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Toutes les commandes sont traitées</h3>
            <p className="mt-1 text-gray-500">Aucune commande en attente de livraison</p>
          </div>
        )}
      </div>
    </>
  );
}

// Sous-composant pour le contenu Admin/Vendeur
function AdminVendeurContent({
  user,
  stats,
  products,
  lowStockProducts,
  rapport,
  monthlyGoals,
  currentGoal,
  monthlyProgress,
  showGoalModal,
  newGoal,
  setNewGoal,
  setShowGoalModal,
  handleAddGoal,
  calculateProgress,
  formatCurrency
}) {
  return (
    <>
      {/* Section Objectifs Mensuels */}
      <div className="bg-white p-6 rounded-xl shadow mb-10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {user?.role === 'admin' ? 'Objectifs Mensuels' : 'Mon Objectif Mensuel'}
          </h2>
          {user?.role === 'admin' && (
            <button 
              onClick={() => setShowGoalModal(true)} 
              className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
            >
              + Ajouter Objectif
            </button>
          )}
        </div>

        {user?.role === 'admin' ? (
          monthlyGoals.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">Mois</th>
                    <th className="p-2 border">Objectif</th>
                    <th className="p-2 border">Ventes</th>
                    <th className="p-2 border">Progression</th>
                    <th className="p-2 border">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyGoals.map(goal => {
                    const progress = calculateProgress(goal.actualSales, goal.targetAmount);
                    return (
                      <tr key={goal.id}>
                        <td className="p-2 border">
                          {new Date(goal.month).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                        </td>
                        <td className="p-2 border">{formatCurrency(goal.targetAmount)}</td>
                        <td className="p-2 border">{formatCurrency(goal.actualSales)}</td>
                        <td className="p-2 border">
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div 
                              className="bg-blue-600 h-2.5 rounded-full" 
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-sm">{progress}%</span>
                        </td>
                        <td className="p-2 border">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            progress >= 100 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {progress >= 100 ? 'Atteint' : 'En cours'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p>Aucun objectif défini</p>
          )
        ) : currentGoal ? (
          <div>
            <div className="mb-4">
              <h3 className="font-medium">
                {new Date(currentGoal.month).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
              </h3>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
              <div 
                className="bg-blue-600 h-4 rounded-full" 
                style={{ 
                  width: `${calculateProgress(currentGoal.actualSales, currentGoal.targetAmount)}%` 
                }}
              />
            </div>
            
            <div className="flex justify-between text-sm mb-4">
              <span>0 DH</span>
              <span>{formatCurrency(currentGoal.targetAmount)}</span>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-3 rounded">
                <p className="text-gray-600">Objectif</p>
                <p className="text-xl font-bold">{formatCurrency(currentGoal.targetAmount)}</p>
              </div>
              <div className="bg-green-50 p-3 rounded">
                <p className="text-gray-600">Ventes</p>
                <p className="text-xl font-bold">{formatCurrency(currentGoal.actualSales)}</p>
                <p className="text-sm text-gray-500">
                  {calculateProgress(currentGoal.actualSales, currentGoal.targetAmount)}% atteint
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p>Aucun objectif défini</p>
        )}
      </div>

      {/* Section Produits en faible stock */}
      {lowStockProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-red-50 border-l-4 border-red-500 p-4 rounded"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-red-700">
              <FaExclamationTriangle />
              <h3 className="font-bold">Stock Faible ({lowStockProducts.length} produits)</h3>
            </div>
            <Link to="/produit" className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
              Voir tous <FaArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {lowStockProducts.slice(0, 3).map(product => (
              <div key={product.id} className="bg-white p-3 rounded shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{product.designation}</p>
                    <p className="text-sm">
                      Stock: <span className="font-semibold text-red-600">{product.quantity}</span>
                    </p>
                  </div>
                  <Link to="/produit" className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded transition">
                    edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Section Statistiques */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          <StatCard 
            title="Vendeurs" 
            count={stats.vendeurs || 0} 
            icon={<FaUserTie />} 
            color="bg-blue-500" 
          />
          <StatCard 
            title="Caissiers" 
            count={stats.caissiers || 0} 
            icon={<FaCashRegister />} 
            color="bg-purple-500" 
          />
          <StatCard 
            title="Clients" 
            count={stats.clients || 0} 
            icon={<FaUsers />} 
            color="bg-green-500" 
          />
          <StatCard 
            title="Produits" 
            count={stats.produits || 0} 
            icon={<FaBox />} 
            color="bg-yellow-500" 
          />
        </div>
      )}

      {/* Section Rapports */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Rapport produits vendus */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-bold mb-4">Produits Vendus</h2>
          {rapport.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">Produit</th>
                    <th className="p-2 border">Quantité</th>
                    <th className="p-2 border">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {rapport.map((item, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-2">{item.product}</td>
                      <td className="p-2 text-center">{item.totalQuantity}</td>
                      <td className="p-2 text-right">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">Aucune donnée de vente disponible</p>
          )}
        </div>

        {/* Graphique CA par mois */}
        {stats?.caParMois && (
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-xl font-semibold mb-4">Chiffre d'Affaires</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.caParMois}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="mois" />
                  <YAxis tickFormatter={value => `${value} DH`} />
                  <Tooltip 
                    formatter={(value) => [`${value} DH`, 'CA']}
                    labelFormatter={label => `Mois: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#6366f1" 
                    strokeWidth={2}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Section Progression Mensuelle */}
      {monthlyProgress && (
        <div className="bg-white p-6 rounded-xl shadow mt-10">
          <h2 className="text-xl font-semibold mb-4">Progression Mensuelle</h2>
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Objectif: {formatCurrency(monthlyProgress.targetAmount)}</span>
                <span className="font-medium">
                  {monthlyProgress.isCompleted ? 'Objectif atteint!' : 'En cours'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-green-500 h-4 rounded-full" 
                  style={{ width: `${monthlyProgress.percentage}%` }}
                />
              </div>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{monthlyProgress.percentage}%</p>
              <p className="text-sm text-gray-500">
                {formatCurrency(monthlyProgress.current)} / {formatCurrency(monthlyProgress.target)}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Composant Carte de Statistique
function StatCard({ title, count, icon, color }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`${color} p-5 rounded-xl shadow text-white flex items-center space-x-4`}
    >
      <div className="p-3 bg-white bg-opacity-20 rounded-full">
        {icon}
      </div>
      <div>
        <p className="text-sm opacity-90">{title}</p>
        <p className="text-2xl font-bold">{count}</p>
      </div>
    </motion.div>
  );}