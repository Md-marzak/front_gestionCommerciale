import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from '../services/api';
import Swal from 'sweetalert2';
import { downloadInvoicePdf } from '../utils/downloadInvoice';

export default function HistoriqueClient() {
  const { clientId } = useParams();
  const [ventes, setVentes] = useState([]);
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const safeNumber = (value, defaultValue = 0) => {
    const num = Number(value);
    return isNaN(num) ? defaultValue : num;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientResponse, ventesResponse] = await Promise.all([
          axios.get(`/clients/${clientId}`, { withCredentials: true }),
          axios.get(`/sales/client/${clientId}`, { withCredentials: true })
        ]);
        
        const normalizedVentes = ventesResponse.data.map(vente => ({
          ...vente,
          totalTTC: safeNumber(vente.totalTTC)
        }));

        setClient(clientResponse.data);
        setVentes(normalizedVentes);
      } catch (error) {
        console.error('Error:', error);
        setError(error.response?.data?.message || 'Erreur de chargement');
        Swal.fire({
          title: 'Erreur',
          text: 'Impossible de charger l\'historique',
          icon: 'error',
          background: '#fff',
          confirmButtonColor: '#3b82f6'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [clientId]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
        <div className="text-red-500 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Erreur</h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <Link 
          to="/client" 
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md transition font-medium"
        >
          Retour aux clients
        </Link>
      </div>
    </div>
  );

  if (!client) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
        <div className="text-gray-500 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Client non trouvé</h2>
        <p className="text-gray-600 mb-6">Le client demandé n'existe pas ou a été supprimé</p>
        <Link 
          to="/client" 
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md transition font-medium"
        >
          Retour aux clients
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Historique des ventes pour <span className="text-blue-600">{client.nom}</span>
            </h1>
            <p className="text-gray-500 mt-1">Total des ventes: {ventes.length}</p>
          </div>
          <Link 
            to="/client" 
            className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-md transition font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Retour aux clients
          </Link>
        </div>

        <div className="bg-white shadow-xl rounded-xl overflow-hidden">
          {ventes.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Aucune vente trouvée</h3>
              <p className="mt-1 text-gray-500">Ce client n'a pas encore effectué d'achat</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produits</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Facture</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {ventes.map(vente => (
                    <tr key={vente.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {new Date(vente.createdAt).toLocaleDateString('fr-FR')}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(vente.createdAt).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <ul className="list-disc pl-5 space-y-1">
                          {vente.items?.map(item => (
                            <li key={item.id} className="text-sm text-gray-800">
                              <span className="font-medium">{item.product?.designation}</span>
                              <span className="text-gray-500 ml-2">(x{item.quantity})</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                          {safeNumber(vente.totalTTC).toFixed(2)} dh
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => downloadInvoicePdf(vente)}
                          className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
                        >
                          <svg className="-ml-1 mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          Télécharger
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {ventes.length > 0 && (
          <div className="mt-6 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
            <div className="flex flex-wrap justify-between items-center">
              <div className="mb-4 sm:mb-0">
                <h3 className="text-lg font-medium text-gray-900">Récapitulatif</h3>
                <p className="text-gray-500">Total des ventes pour ce client</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Montant total</p>
                <p className="text-2xl font-bold text-blue-600">
                  {ventes.reduce((sum, vente) => sum + safeNumber(vente.totalTTC), 0).toFixed(2)} dh
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}