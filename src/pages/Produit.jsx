import { useEffect, useState } from 'react';
import axios from '../services/api';
import Swal from 'sweetalert2';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FaHome, FaUser, FaShoppingCart, FaBox, 
  FaFileInvoice, FaMoneyBillWave, FaSignOutAlt,
  FaPlus, FaEdit, FaTrash, FaSearch
} from 'react-icons/fa';

export default function Produit() {
  // États principaux
  const [produits, setProduits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // États pour les modals
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [quantity, setQuantity] = useState('');

  // États pour le formulaire
  const [formData, setFormData] = useState({
    designation: '',
    reference: '',
    priceHT: 0,
    priceTTC: 0,
    quantity: 0,
    categoryId: '',
    variantColor: '',
    variantSize: ''
  });

  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  // Fonction pour convertir les valeurs en nombres
  const convertToNumber = (value) => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const num = parseFloat(value.replace(',', '.'));
      return isNaN(num) ? 0 : num;
    }
    return 0;
  };

  // Récupération du profil utilisateur, des produits et des catégories
  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await axios.get('/auth/profile', { withCredentials: true });
        setUserRole(profileRes.data.role);
        await fetchProduits();
        await fetchCategories();
      } catch (error) {
        navigate('/login');
      }
    };
    
    fetchData();
  }, [navigate]);

  // Récupération des produits avec conversion des types
  const fetchProduits = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/products', { withCredentials: true });
      
      // Conversion des données reçues
      const formattedProducts = res.data.map(produit => ({
        ...produit,
        id: produit.id,
        designation: produit.designation || '',
        reference: produit.reference || '',
        priceHT: convertToNumber(produit.priceHT),
        priceTTC: convertToNumber(produit.priceTTC),
        quantity: Math.floor(convertToNumber(produit.quantity)), // Quantité doit être un entier
        category: produit.category || {},
        variantColor: produit.variantColor || '',
        variantSize: produit.variantSize || ''
      }));
      
      setProduits(formattedProducts);
    } catch (err) {
      Swal.fire('Erreur', 'Impossible de charger les produits', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Récupération des catégories
  const fetchCategories = async () => {
    try {
      const res = await axios.get('/categories', { withCredentials: true });
      setCategories(res.data);
    } catch (err) {
      Swal.fire('Erreur', 'Impossible de charger les catégories', 'error');
    }
  };

  // Gestion des changements de formulaire avec validation
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    let updatedForm = { ...formData, [name]: value };
    
    // Calcul automatique du TTC si HT change
    if (name === 'priceHT') {
      const ht = convertToNumber(value);
      updatedForm.priceTTC = ht * 1.2; // TVA 20%
    }
    
    // Conversion spéciale pour les champs numériques
    if (name === 'priceHT' || name === 'priceTTC') {
      const numValue = convertToNumber(value);
      updatedForm = { ...updatedForm, [name]: numValue };
    } 
    else if (name === 'quantity') {
      const intValue = Math.floor(convertToNumber(value));
      updatedForm = { ...updatedForm, [name]: intValue };
    }
    
    setFormData(updatedForm);
  };

  // Formatage des nombres pour l'affichage
  const formatNumber = (value, decimals = 2) => {
    const num = convertToNumber(value);
    return num.toFixed(decimals);
  };

  // Ajout d'un produit
  const handleAddProduct = async () => {
    try {
      await axios.post('/products', formData, { withCredentials: true });
      Swal.fire('Succès', 'Produit ajouté avec succès', 'success');
      setShowModal(false);
      resetForm();
      await fetchProduits();
    } catch (err) {
      Swal.fire('Erreur', err.response?.data?.message || "Erreur lors de l'ajout", 'error');
    }
  };

  // Modification d'un produit
  const handleEditProduct = async () => {
    try {
      await axios.put(`/products/${editingId}`, formData, { withCredentials: true });
      Swal.fire('Succès', 'Produit modifié avec succès', 'success');
      setShowModal(false);
      resetForm();
      await fetchProduits();
    } catch (err) {
      Swal.fire('Erreur', err.response?.data?.message || "Erreur lors de la modification", 'error');
    }
  };

  // Suppression d'un produit
  const handleDeleteProduct = async () => {
    try {
      await axios.delete(`/products/${currentProduct.id}`, { withCredentials: true });
      Swal.fire('Succès', 'Produit supprimé avec succès', 'success');
      setShowDeleteModal(false);
      await fetchProduits();
    } catch (err) {
      Swal.fire('Erreur', err.response?.data?.message || 'Erreur lors de la suppression', 'error');
    }
  };

  // Réinitialisation du formulaire
  const resetForm = () => {
    setFormData({
      designation: '',
      reference: '',
      priceHT: 0,
      priceTTC: 0,
      quantity: 0,
      categoryId: '',
      variantColor: '',
      variantSize: ''
    });
    setEditingId(null);
  };

  // Ouverture du modal d'ajout
  const handleAddNew = () => {
    resetForm();
    setShowModal(true);
  };

  // Ouverture du modal d'édition
  const handleEdit = (produit) => {
    setFormData({
      designation: produit.designation,
      reference: produit.reference,
      priceHT: produit.priceHT,
      priceTTC: produit.priceTTC,
      quantity: produit.quantity,
      categoryId: produit.category?.id || '',
      variantColor: produit.variantColor || '',
      variantSize: produit.variantSize || ''
    });
    setEditingId(produit.id);
    setShowModal(true);
  };

  // Modification de la quantité seulement
  const updateQuantity = async () => {
    const quantite = Math.floor(convertToNumber(quantity));
    if (isNaN(quantite)) {
      Swal.fire('Erreur', 'Veuillez entrer une quantité valide', 'error');
      return;
    }
  
    try {
      await axios.patch(
        `/products/${currentProduct.id}/quantity`,
        { quantity: quantite },
        { withCredentials: true }
      );
      setProduits(prev => prev.map(p => 
        p.id === currentProduct.id ? { ...p, quantity: quantite } : p
      ));
      Swal.fire('Succès', 'Quantité mise à jour', 'success');
      setShowModal(false);
    } catch (err) {
      Swal.fire('Erreur', err.response?.data?.message || 'Erreur lors de la mise à jour', 'error');
    }
  };

  // Fonctions de permission
  const canAddProduct = () => userRole === 'admin';
  const canEditProduct = () => userRole === 'admin';
  const canDeleteProduct = () => userRole === 'admin';
  const canEditQuantity = () => userRole === 'admin' || userRole === 'magasinier';

  // Filtrage des produits
  const filteredProduits = produits.filter(produit =>
    produit.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
    produit.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (produit.category?.name && produit.category.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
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
          {(userRole !== 'magasinier' && userRole !== 'caissier') && (
            <NavLink to="/vente" icon={<FaShoppingCart />} text="Ventes" />
          )}
          <NavLink to="/produit" icon={<FaBox />} text="Produits" active />
          <NavLink to="/toutevente" icon={<FaFileInvoice />} text="Factures" />
          {(userRole === 'admin' || userRole === 'caissier') && (
            <NavLink to="/caisse" icon={<FaMoneyBillWave />} text="Caisse" />
          )}
        </div>
        
        <button
          onClick={async () => {
            try {
              await axios.get('/auth/logout', { withCredentials: true });
              navigate('/login');
            } catch (err) {
              Swal.fire('Erreur', 'Problème lors de la déconnexion', 'error');
            }
          }}
          className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition font-medium"
        >
          <FaSignOutAlt />
          <span>Déconnexion</span>
        </button>
      </nav>

      {/* Contenu principal */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <FaBox className="text-indigo-500" />
            <span>Gestion des Produits</span>
          </h1>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Rechercher un produit..."
                className="pl-10 pr-4 py-2 border rounded-md w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            {canAddProduct() && (
              <button 
                onClick={handleAddNew}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <FaPlus /> Ajouter un produit
              </button>
            )}
          </div>
        </div>

        {/* Liste des produits */}
        {filteredProduits.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProduits.map(produit => (
              <div key={produit.id} className="bg-white shadow-md rounded-lg p-5 hover:shadow-xl transition relative">
                {/* Bouton de suppression (admin seulement) */}
                {canDeleteProduct() && (
                  <button 
                    onClick={() => {
                      setCurrentProduct(produit);
                      setShowDeleteModal(true);
                    }}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700 p-1"
                    title="Supprimer le produit"
                  >
                    <FaTrash />
                  </button>
                )}
                
                {/* Bouton d'édition (admin seulement) */}
                {canEditProduct() && (
                  <button 
                    onClick={() => handleEdit(produit)}
                    className="absolute top-2 right-10 text-blue-500 hover:text-blue-700 p-1"
                    title="Modifier le produit"
                  >
                    <FaEdit />
                  </button>
                )}
                
                {/* Détails du produit */}
                <h3 className="text-lg font-semibold text-indigo-700 mb-2 pr-8">{produit.designation}</h3>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Réf:</span> {produit.reference}
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Quantité:</span> {produit.quantity}
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Prix HT:</span> {formatNumber(produit.priceHT)} DH
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Prix TTC:</span> {formatNumber(produit.priceTTC)} DH
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Catégorie:</span> {produit.category?.name || 'Non définie'}
                </p>
                {produit.variantColor && (
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="font-medium">Couleur:</span> {produit.variantColor}
                  </p>
                )}
                {produit.variantSize && (
                  <p className="text-sm text-gray-600 mb-4">
                    <span className="font-medium">Taille:</span> {produit.variantSize}
                  </p>
                )}
                
                {/* Bouton de modification de quantité (admin + magasinier) */}
                {canEditQuantity() && (
                  <button
                    onClick={() => {
                      setCurrentProduct(produit);
                      setQuantity(produit.quantity.toString());
                      setShowModal(true);
                    }}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md text-sm flex items-center justify-center gap-2"
                  >
                    <FaEdit />
                    Modifier quantité
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500 bg-white rounded-lg shadow">
            {searchTerm ? 
              "Aucun produit ne correspond à votre recherche" : 
              "Aucun produit disponible"}
          </div>
        )}

        {/* Modal pour ajout/modification de produit */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">
                  {editingId ? `Modifier ${formData.designation}` : 'Ajouter un nouveau produit'}
                </h3>
                <button 
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700 text-xl"
                >
                  &times;
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Désignation *</label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Référence *</label>
                  <input
                    type="text"
                    name="reference"
                    value={formData.reference}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix HT (DH) *</label>
                  <input
                    type="number"
                    name="priceHT"
                    value={formData.priceHT}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix TTC (DH) *</label>
                  <input
                    type="number"
                    name="priceTTC"
                    value={formData.priceTTC}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantité *</label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    min="0"
                    step="1"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  >
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Couleur (optionnel)</label>
                  <input
                    type="text"
                    name="variantColor"
                    value={formData.variantColor}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Taille (optionnel)</label>
                  <input
                    type="text"
                    name="variantSize"
                    value={formData.variantSize}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={editingId ? handleEditProduct : handleAddProduct}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  {editingId ? 'Enregistrer' : 'Ajouter'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de modification de quantité */}
        {showModal && currentProduct && !editingId && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">
                  Modifier quantité: {currentProduct.designation}
                </h3>
                <button 
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-xl"
                >
                  &times;
                </button>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nouvelle quantité
                </label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  min="0"
                  step="1"
                />
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={updateQuantity}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de confirmation de suppression */}
        {showDeleteModal && currentProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-red-600">
                  Confirmer la suppression
                </h3>
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-xl"
                >
                  &times;
                </button>
              </div>
              
              <p className="mb-6">
                Êtes-vous sûr de vouloir supprimer définitivement le produit <strong>{currentProduct.designation}</strong> ?
                Cette action est irréversible.
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteProduct}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Confirmer la suppression
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Composant NavLink réutilisable
const NavLink = ({ to, icon, text, active = false }) => (
  <Link
    to={to}
    className={`flex items-center space-x-2 px-3 py-2 rounded-md transition ${
      active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'
    }`}
  >
    {icon}
    <span>{text}</span>
  </Link>
);