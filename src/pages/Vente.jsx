import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../services/api';
import Swal from 'sweetalert2';
import { 
  FaHome, FaUser, FaShoppingCart, FaBox, 
  FaFileInvoice, FaMoneyBillWave, FaSignOutAlt,
  FaPlus, FaEdit, FaTrash, FaTimes, FaSearch
} from 'react-icons/fa';

export default function Vente() {
  const [clients, setClients] = useState([]);
  const [produits, setProduits] = useState([]);
  const [commande, setCommande] = useState([]);
  const [clientId, setClientId] = useState('');
  const [userRole, setUserRole] = useState('');
  const [userId, setUserId] = useState(null);
  const [quantites, setQuantites] = useState({});
  const [showClientModal, setShowClientModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeCategory, setActiveCategory] = useState('glaces');
  const [searchClient, setSearchClient] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/auth/profile', { withCredentials: true })
      .then(res => {
        setUserRole(res.data.role);
        setUserId(res.data.id);
      })
      .catch(() => navigate('/login'));
    
    axios.get('/clients', { withCredentials: true })
      .then(res => setClients(res.data))
      .catch(err => console.error("Erreur chargement clients", err));
    
    axios.get('/products', { withCredentials: true })
      .then(res => setProduits(res.data.filter(p => p.quantity > 0)))
      .catch(err => console.error("Erreur chargement produits", err));
  }, [navigate]);

  const handleQuantiteChange = (id, value) => {
    const newValue = Math.max(0, parseInt(value) || 0);
    setQuantites({ ...quantites, [id]: newValue });
  };

  const ajouterProduit = (produit) => {
    const quantite = quantites[produit.id];
    if (!quantite || quantite <= 0) {
      return Swal.fire('Erreur', 'Veuillez saisir une quantité valide', 'error');
    }

    if (quantite > produit.quantity) {
      return Swal.fire('Erreur', 'Stock insuffisant pour ce produit', 'error');
    }

    const existingIndex = commande.findIndex(item => item.produit.id === produit.id);
    
    if (existingIndex >= 0) {
      const newCommande = [...commande];
      newCommande[existingIndex].quantite += quantite;
      setCommande(newCommande);
    } else {
      setCommande([...commande, { produit, quantite }]);
    }

    setQuantites({ ...quantites, [produit.id]: '' });
    setShowProductModal(false);
  };

  const supprimerProduit = (index) => {
    const newCommande = [...commande];
    newCommande.splice(index, 1);
    setCommande(newCommande);
  };

  const totalCommande = commande.reduce((acc, item) => acc + item.quantite * item.produit.priceTTC, 0);

  const validerCommande = async () => {
    if (!clientId) return Swal.fire('Erreur', 'Veuillez choisir un client', 'error');
    if (commande.length === 0) return Swal.fire('Erreur', 'Panier vide', 'error');
    if (!userId) return Swal.fire('Erreur', 'Utilisateur non identifié', 'error');

    const result = await Swal.fire({
      title: 'Confirmer la vente',
      html: `
        <div class="text-left">
          <p class="mb-2">Client: <strong>${clients.find(c => c.id === clientId)?.nom}</strong></p>
          <p class="mb-2">Total: <strong>${totalCommande.toFixed(2)} FCFA</strong></p>
          <p>${commande.length} produit(s) dans le panier</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Confirmer',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#3085d6',
    });

    if (!result.isConfirmed) return;

    try {
      const items = commande.map(item => ({
        productId: item.produit.id,
        quantity: item.quantite,
      }));

      await axios.post('/sales', { 
        clientId, 
        items,
        vendeurId: userId
      }, { withCredentials: true });

      const produitsResponse = await axios.get('/products', { withCredentials: true });
      setProduits(produitsResponse.data.filter(p => p.quantity > 0));

      Swal.fire({
        title: 'Succès',
        text: 'Vente enregistrée avec succès',
        icon: 'success',
        confirmButtonText: 'OK'
      });

      setCommande([]);
      setClientId('');
    } catch (err) {
      Swal.fire('Erreur', err.response?.data?.message || 'Erreur lors de la vente', 'error');
    }
  };

  const handleLogout = async () => {
    try {
      await axios.get('/auth/logout', { withCredentials: true });
      navigate('/login');
    } catch (err) {
      console.error('Erreur lors de la déconnexion', err);
    }
  };

  const openProductModal = (produit) => {
    setSelectedProduct(produit);
    setShowProductModal(true);
  };

  const filteredClients = clients.filter(client => 
    client.nom.toLowerCase().includes(searchClient.toLowerCase()) ||
    client.telephone.includes(searchClient)
  );

  const glaces = produits.filter(p => p.category.name === 'Glaces' && p.quantity > 0);
  const pates = produits.filter(p => p.category.name === 'Pâtes à tartiner' && p.quantity > 0);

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
          <NavLink to="/vente" icon={<FaShoppingCart />} text="Ventes" active />
          <NavLink to="/produit" icon={<FaBox />} text="Produits" />
          <NavLink to="/toutevente" icon={<FaFileInvoice />} text="Factures" />
          {(userRole === 'admin' || userRole === 'caissier') && (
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
          <FaShoppingCart className="text-indigo-500" />
          <span>Nouvelle Vente</span>
        </h1>

        {userRole !== 'caissier' ? (
          <>
            {/* Client Selection */}
            <div className="bg-white shadow-md rounded-lg p-6 mb-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Client</h2>
                <button 
                  onClick={() => setShowClientModal(true)}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm"
                >
                  <FaUser />
                  {clientId ? 'Changer de client' : 'Choisir un client'}
                </button>
              </div>
              
              {clientId ? (
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div>
                    <p className="font-medium text-gray-800">
                      {clients.find(c => c.id === clientId)?.nom}
                    </p>
                    <p className="text-sm text-gray-600">
                      {clients.find(c => c.id === clientId)?.telephone}
                    </p>
                  </div>
                  <button 
                    onClick={() => setClientId('')}
                    className="text-red-500 hover:text-red-700 p-2"
                  >
                    <FaTimes />
                  </button>
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                  <p className="text-lg">Aucun client sélectionné</p>
                  <p className="text-sm mt-2">Veuillez sélectionner un client pour continuer</p>
                </div>
              )}
            </div>

            {/* Product Categories */}
            <div className="flex mb-6 bg-white rounded-lg shadow overflow-hidden border border-gray-200">
              <button
                onClick={() => setActiveCategory('glaces')}
                className={`flex-1 py-3 font-medium flex items-center justify-center gap-2 ${activeCategory === 'glaces' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
              >
                Glaces
              </button>
              <button
                onClick={() => setActiveCategory('pates')}
                className={`flex-1 py-3 font-medium flex items-center justify-center gap-2 ${activeCategory === 'pates' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
              >
                Pâtes à tartiner
              </button>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {activeCategory === 'glaces' ? (
                glaces.length > 0 ? (
                  glaces.map(prod => (
                    <div key={prod.id} className="bg-white shadow-md rounded-lg p-5 hover:shadow-xl transition">
                      <h3 className="text-lg font-semibold text-indigo-700 mb-2">{prod.designation}</h3>
                      <p className="text-sm text-gray-600 mb-1">Prix TTC: {prod.priceTTC} DH</p>
                      <p className="text-sm text-gray-600 mb-3">Stock: {prod.quantity}</p>
                      <button
                        onClick={() => openProductModal(prod)}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-md text-sm flex items-center justify-center gap-2"
                      >
                        <FaPlus />
                        Ajouter au panier
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="col-span-3 text-center py-12 text-gray-500 bg-white rounded-lg shadow">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                      <FaBox className="text-gray-400 text-xl" />
                    </div>
                    <p className="text-lg font-medium">Aucun produit disponible</p>
                    <p className="text-sm mt-1">Aucun produit disponible dans cette catégorie</p>
                  </div>
                )
              ) : (
                pates.length > 0 ? (
                  pates.map(prod => (
                    <div key={prod.id} className="bg-white shadow-md rounded-lg p-5 hover:shadow-xl transition">
                      <h3 className="text-lg font-semibold text-indigo-700 mb-2">{prod.designation}</h3>
                      <p className="text-sm text-gray-600 mb-1">Prix TTC: {prod.priceTTC} DH</p>
                      <p className="text-sm text-gray-600 mb-3">Stock: {prod.quantity}</p>
                      <button
                        onClick={() => openProductModal(prod)}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-md text-sm flex items-center justify-center gap-2"
                      >
                        <FaPlus />
                        Ajouter au panier
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="col-span-3 text-center py-12 text-gray-500 bg-white rounded-lg shadow">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                      <FaBox className="text-gray-400 text-xl" />
                    </div>
                    <p className="text-lg font-medium">Aucun produit disponible</p>
                    <p className="text-sm mt-1">Aucun produit disponible dans cette catégorie</p>
                  </div>
                )
              )}
            </div>

            {/* Order Summary */}
            <div className="bg-white shadow-md rounded-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Récapitulatif de la commande</h2>
                {commande.length > 0 && (
                  <button
                    onClick={validerCommande}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md flex items-center gap-2"
                  >
                    <FaShoppingCart />
                    Valider la vente
                  </button>
                )}
              </div>

              {commande.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produit</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix unitaire</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantité</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {commande.map((item, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.produit.designation}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.produit.priceTTC} DH</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.quantite}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{(item.quantite * item.produit.priceTTC).toFixed(2)} DH</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button
                              onClick={() => supprimerProduit(index)}
                              className="text-red-500 hover:text-red-700"
                              title="Supprimer"
                            >
                              <FaTrash />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan="3" className="px-6 py-3 text-right text-sm font-medium text-gray-500">Total</td>
                        <td colSpan="2" className="px-6 py-3 text-sm font-semibold text-gray-900">{totalCommande.toFixed(2)} DH</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                    <FaShoppingCart className="text-gray-400 text-xl" />
                  </div>
                  <p className="text-lg font-medium">Votre panier est vide</p>
                  <p className="text-sm mt-1">Ajoutez des produits pour commencer une vente</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="bg-white shadow-md rounded-lg p-6 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4 mx-auto">
              <FaShoppingCart className="text-gray-400 text-xl" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">Accès restreint</h3>
            <p className="text-gray-600">Les caissiers ne peuvent pas effectuer de ventes. Veuillez consulter la section Historique pour voir les ventes.</p>
          </div>
        )}
      </div>

      {/* Client Selection Modal */}
      {showClientModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md max-h-[80vh] overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Sélectionner un client</h3>
                <button
                  onClick={() => setShowClientModal(false)}
                  className="text-gray-500 hover:text-gray-700 p-2"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="mb-4 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Rechercher un client..."
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={searchClient}
                  onChange={(e) => setSearchClient(e.target.value)}
                />
              </div>

              <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                {filteredClients.length > 0 ? (
                  filteredClients.map(client => (
                    <div
                      key={client.id}
                      onClick={() => {
                        setClientId(client.id);
                        setShowClientModal(false);
                        setSearchClient('');
                      }}
                      className={`p-4 border rounded-lg cursor-pointer transition ${clientId === client.id ? 'bg-indigo-50 border-indigo-300' : 'hover:bg-gray-50 border-gray-200'}`}
                    >
                      <p className="font-medium text-gray-800">{client.nom}</p>
                      <p className="text-sm text-gray-600">{client.telephone}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Aucun client trouvé</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Quantity Modal */}
      {showProductModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Ajouter au commande</h3>
                <button
                  onClick={() => setShowProductModal(false)}
                  className="text-gray-500 hover:text-gray-700 p-2"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="mb-4">
                <h4 className="text-lg font-medium text-gray-800">{selectedProduct.designation}</h4>
                <div className="flex justify-between mt-2">
                  <p className="text-gray-600">Prix TTC: {selectedProduct.priceTTC} DH</p>
                  <p className="text-gray-600">Stock: {selectedProduct.quantity}</p>
                </div>
              </div>

              <div className="mb-6">
                <label className="block mb-2 font-medium text-gray-700">Quantité</label>
                <div className="flex items-center">
                  <button
                    onClick={() => handleQuantiteChange(selectedProduct.id, (quantites[selectedProduct.id] || 0) - 1)}
                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-l-lg hover:bg-gray-300 disabled:opacity-50"
                    disabled={(quantites[selectedProduct.id] || 0) <= 0}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantites[selectedProduct.id] || ''}
                    onChange={(e) => handleQuantiteChange(selectedProduct.id, e.target.value)}
                    className="border-t border-b border-gray-300 w-16 text-center py-2 focus:ring-indigo-500 focus:border-indigo-500"
                    min="1"
                    max={selectedProduct.quantity}
                  />
                  <button
                    onClick={() => handleQuantiteChange(selectedProduct.id, (quantites[selectedProduct.id] || 0) + 1)}
                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-r-lg hover:bg-gray-300 disabled:opacity-50"
                    disabled={(quantites[selectedProduct.id] || 0) >= selectedProduct.quantity}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={() => ajouterProduit(selectedProduct)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Ajouter au commande
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable NavLink component
const NavLink = ({ to, icon, text, active = false }) => (
  <Link
    to={to}
    className={`flex items-center space-x-2 px-3 py-2 rounded-md transition ${active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
  >
    {icon}
    <span>{text}</span>
  </Link>
);