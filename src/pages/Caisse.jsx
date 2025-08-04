import { useEffect, useState } from 'react';
import axios from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { FaMoneyBillWave, FaCheckCircle, FaShippingFast, FaShoppingCart } from 'react-icons/fa';
import { FiUser, FiHome, FiFileText, FiPackage } from 'react-icons/fi';
import Swal from 'sweetalert2';

export default function Caisse() {
  const [ventesLivrees, setVentesLivrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVente, setSelectedVente] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('ESPECES');
  const navigate = useNavigate();

  const safeToFixed = (value, decimals = 2) => {
    const num = Number(value);
    return isNaN(num) ? '0.00' : num.toFixed(decimals);
  };

  const fetchUnpaidSales = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/sales/unpaid', { 
        withCredentials: true 
      });
      setVentesLivrees(response.data);
    } catch (error) {
      console.error('Error:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les ventes non payées',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnpaidSales();
  }, []);

  const handlePayment = async () => {
    if (!selectedVente) return;

    try {
      const paymentData = {
        amount: parseFloat(safeToFixed(selectedVente.totalTTC)),
        paymentMethod,
        saleId: selectedVente.id
      };

      await axios.post(`/sales/${selectedVente.id}/payments`, paymentData, { 
        withCredentials: true 
      });

      await Swal.fire({
        title: 'Succès',
        text: 'Paiement enregistré avec succès',
        icon: 'success',
        confirmButtonColor: '#4f46e5',
        timer: 2000,
        timerProgressBar: true
      });

      // Rafraîchir la liste des ventes non payées
      await fetchUnpaidSales();
      setSelectedVente(null);
    } catch (error) {
      console.error('Payment error:', error);
      Swal.fire({
        title: 'Erreur',
        text: error.response?.data?.message || 'Échec du paiement',
        icon: 'error',
        confirmButtonColor: '#4f46e5'
      });
    }
  };

  const handleLogout = async () => {
    try {
      await axios.get('/auth/logout', { withCredentials: true });
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Échec de la déconnexion',
        icon: 'error',
        confirmButtonColor: '#4f46e5'
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-3 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center">
          <FaShoppingCart className="text-indigo-600 text-2xl mr-2" />
          <span className="text-xl font-bold text-indigo-700">Gestion Commerciale</span>
        </div>
        <div className="hidden md:flex space-x-6">
          <Link to="/accueil" className="flex items-center text-gray-600 hover:text-indigo-600 transition">
            <FiHome className="mr-1" /> Accueil
          </Link>
          <Link to="/client" className="flex items-center text-indigo-600 font-semibold">
            <FiUser className="mr-1" /> Clients
          </Link>
          <Link to="/vente" className="flex items-center text-gray-600 hover:text-indigo-600 transition">
            <FaShoppingCart className="mr-1 text-sm" /> Ventes
          </Link>
          <Link to="/produit" className="flex items-center text-gray-600 hover:text-indigo-600 transition">
            <FiPackage className="mr-1" /> Produits
          </Link>
          <Link to="/toutevente" className="flex items-center text-gray-600 hover:text-indigo-600 transition">
            <FiFileText className="mr-1" /> Factures
          </Link>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition font-medium flex items-center"
        >
          Déconnexion
        </button>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center">
          <FaMoneyBillWave className="mr-3 text-indigo-600" />
          Gestion de la Caisse
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Liste des ventes livrées non payées */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold mb-6 text-gray-800 flex items-center">
              <FaShippingFast className="mr-2 text-indigo-500" />
              Ventes Livrées Non Payées
            </h2>
            
            {ventesLivrees.length === 0 ? (
              <div className="text-center py-12">
                <FaCheckCircle className="mx-auto text-4xl text-gray-300 mb-4" />
                <p className="text-gray-500">Toutes les ventes sont payées</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {ventesLivrees.map(vente => (
                  <div
                    key={vente.id}
                    className={`p-5 border rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedVente?.id === vente.id 
                        ? 'bg-indigo-50 border-indigo-300 shadow-md' 
                        : 'bg-white border-gray-200 hover:border-indigo-200 hover:shadow-sm'
                    }`}
                    onClick={() => setSelectedVente(vente)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-800">Vente #{vente.id}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Client: {vente.client?.nom || 'Non spécifié'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(vente.createdAt).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg text-indigo-700">
                          {safeToFixed(vente.totalTTC)} dh
                        </p>
                        <span className="inline-block mt-1 px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          À payer
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Panneau de paiement */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold mb-6 text-gray-800 flex items-center">
              <FaCheckCircle className="mr-2 text-indigo-500" />
              Enregistrement de Paiement
            </h2>
            
            {selectedVente ? (
              <>
                <div className="mb-6 space-y-4 bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">Vente:</span>
                    <span className="font-semibold">#{selectedVente.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">Client:</span>
                    <span>{selectedVente.client?.nom || 'Non spécifié'}</span>
                  </div>
                  <div className="flex justify-between border-t pt-3">
                    <span className="font-medium text-gray-700">Total à payer:</span>
                    <span className="text-xl font-bold text-indigo-700">
                      {safeToFixed(selectedVente.totalTTC)} dh
                    </span>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block mb-3 font-medium text-gray-700">Méthode de paiement</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition"
                  >
                    <option value="ESPECES">Espèces</option>
                    <option value="CARTE">Carte bancaire</option>
                    <option value="CHEQUE">Chèque</option>
                    <option value="VIREMENT">Virement</option>
                  </select>
                </div>

                <button
                  onClick={handlePayment}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-4 rounded-lg transition font-medium shadow-md hover:shadow-lg flex items-center justify-center"
                >
                  Enregistrer le Paiement
                  <FaCheckCircle className="ml-2" />
                </button>
              </>
            ) : (
              <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                <FaMoneyBillWave className="mx-auto text-5xl text-gray-300 mb-4" />
                <p className="text-lg">Sélectionnez une vente à payer</p>
                <p className="text-sm mt-2 text-gray-400">Cliquez sur une vente dans la liste</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}