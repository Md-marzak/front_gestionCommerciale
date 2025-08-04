import { useEffect, useState } from 'react';
import axios from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FaHome, FaShoppingCart, FaBox, FaFileInvoice, 
  FaMoneyBillWave, FaUser, FaSearch, FaPlus, 
  FaEdit, FaTrash, FaHistory, FaSignOutAlt
} from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function Client() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    nom: '',
    adresse: '',
    telephone: '',
    email: '',
    secteur: '',
    numeroCongelateur: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [userRole, setUserRole] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const clientsPerPage = 10;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await axios.get('/auth/profile', { withCredentials: true });
        setUserRole(profileRes.data.role);
        await fetchClients();
      } catch (err) {
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [navigate]);

  const fetchClients = async () => {
    try {
      const res = await axios.get('/clients', { withCredentials: true });
      setClients(res.data);
    } catch (err) {
      Swal.fire('Erreur', 'Impossible de charger les clients', 'error');
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      if (editingId) {
        await axios.put(`/clients/${editingId}`, form, { withCredentials: true });
        Swal.fire('Modifié', 'Client modifié avec succès', 'success');
      } else {
        await axios.post('/clients', form, { withCredentials: true });
        Swal.fire('Ajouté', 'Client ajouté avec succès', 'success');
      }
      resetForm();
      setShowModal(false);
      await fetchClients();
    } catch (err) {
      Swal.fire('Erreur', 'Une erreur est survenue', 'error');
    }
  };

  const resetForm = () => {
    setForm({ 
      nom: '', 
      adresse: '', 
      telephone: '', 
      email: '', 
      secteur: '', 
      numeroCongelateur: '' 
    });
    setEditingId(null);
  };

  const handleEdit = (client) => {
    setForm({ ...client });
    setEditingId(client.id);
    setShowModal(true);
  };

  const handleAddNew = () => {
    resetForm();
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    const deletionType = await Swal.fire({
      title: 'Comment souhaitez-vous supprimer ce client ?',
      icon: 'question',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: 'Supprimer définitivement',
      denyButtonText: 'Supprimer mais garder les ventes',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#d33',
      denyButtonColor: '#3085d6'
    });
  
    if (deletionType.isDismissed) return;
  
    const isHardDelete = deletionType.isConfirmed;
    const keepSales = deletionType.isDenied;
  
    const finalConfirmation = await Swal.fire({
      title: `Confirmez la suppression ${isHardDelete ? 'définitive' : ''}`,
      html: isHardDelete
        ? 'Cette action est irréversible et supprimera toutes les données associées'
        : keepSales
          ? 'Le client sera supprimé mais les ventes associées seront conservées'
          : 'Le client et ses ventes associées seront supprimés',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: `Confirmer la suppression`,
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#d33',
      input: 'checkbox',
      inputPlaceholder: 'Je confirme cette action',
      inputValidator: (value) => !value && 'Vous devez cocher la case pour confirmer'
    });
  
    if (!finalConfirmation.isConfirmed) return;
  
    try {
      const endpoint = `/clients/${id}`;
      
      await axios.delete(endpoint, {
        withCredentials: true,
        data: { keepSales }
      });
  
      Swal.fire(
        'Supprimé',
        `Client supprimé avec succès ${keepSales ? '(ventes conservées)' : ''}`,
        'success'
      );
      fetchClients();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 
        (err.response?.status === 409 
          ? 'Ce client a des ventes associées - impossible de supprimer' 
          : 'Erreur lors de la suppression');
      
      Swal.fire('Erreur', errorMsg, 'error');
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

  const filteredClients = clients.filter(client =>
    client.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.telephone.includes(searchTerm) ||
    (client.email && client.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Pagination
  const indexOfLastClient = currentPage * clientsPerPage;
  const indexOfFirstClient = indexOfLastClient - clientsPerPage;
  const currentClients = filteredClients.slice(indexOfFirstClient, indexOfLastClient);
  const totalPages = Math.ceil(filteredClients.length / clientsPerPage);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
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
          <NavLink to="/client" icon={<FaUser />} text="Clients" active />
          {( userRole != 'magasinier'&& userRole != 'caissier') && (
          <NavLink to="/vente" icon={<FaShoppingCart />} text="Ventes" />
          )}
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

      {/* Contenu principal */}
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {/* En-tête */}
          <div className="px-6 py-4 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <FaUser className="mr-2 text-indigo-500" />
              Gestion des Clients
            </h2>
            
            <div className="flex flex-col md:flex-row w-full md:w-auto gap-3">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Rechercher client..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              {userRole === 'admin' && (
                <button
                  onClick={handleAddNew}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center space-x-2"
                >
                  <FaPlus />
                  <span>Nouveau client</span>
                </button>
              )}
            </div>
          </div>

          {/* Tableau */}
          {filteredClients.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {searchTerm ? 'Aucun client trouvé' : 'Aucun client enregistré'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <TableHeader>Nom</TableHeader>
                    <TableHeader>Adresse</TableHeader>
                    <TableHeader>Téléphone</TableHeader>
                    <TableHeader>Email</TableHeader>
                    <TableHeader>Secteur</TableHeader>
                    <TableHeader>Congélateur</TableHeader>
                    <TableHeader>Historique</TableHeader>
                    {userRole === 'admin' && <TableHeader>Actions</TableHeader>}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentClients.map((client) => (
                    <tr key={client.id} className="hover:bg-gray-50 transition">
                      <TableCell>{client.nom}</TableCell>
                      <TableCell>{client.adresse}</TableCell>
                      <TableCell>{client.telephone}</TableCell>
                      <TableCell>{client.email || '-'}</TableCell>
                      <TableCell>{client.secteur || '-'}</TableCell>
                      <TableCell>{client.numeroCongelateur || '-'}</TableCell>
                      <TableCell>
                        <Link
                          to={`/historique-client/${client.id}`}
                          className="text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                        >
                          <FaHistory className="text-sm" />
                          <span>Voir</span>
                        </Link>
                      </TableCell>
                      {userRole === 'admin' && (
                        <TableCell>
                          <div className="flex space-x-2">
                            <ActionButton 
                              onClick={() => handleEdit(client)}
                              icon={<FaEdit />}
                              color="yellow"
                              title="Modifier"
                            />
                            <ActionButton 
                              onClick={() => handleDelete(client.id)}
                              icon={<FaTrash />}
                              color="red"
                              title="Supprimer"
                            />
                          </div>
                        </TableCell>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
              <PaginationButton
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                text="Précédent"
              />
              
              <span className="text-sm text-gray-700">
                Page {currentPage} sur {totalPages}
              </span>
              
              <PaginationButton
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                text="Suivant"
                right
              />
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">
                {editingId ? 'Modifier Client' : 'Nouveau Client'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                &times;
              </button>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {['nom', 'adresse', 'telephone', 'email', 'secteur', 'numeroCongelateur'].map((field) => (
                <div key={field} className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700 capitalize">
                    {field === 'numeroCongelateur' ? 'Numéro Congélateur' : field}
                  </label>
                  <input
                    name={field}
                    value={form[field]}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    required={field !== 'email' && field !== 'secteur' && field !== 'numeroCongelateur'}
                  />
                </div>
              ))}
            </div>
            
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                {editingId ? 'Modifier' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}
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

const TableHeader = ({ children }) => (
  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
    {children}
  </th>
);

const TableCell = ({ children }) => (
  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
    {children}
  </td>
);

const ActionButton = ({ onClick, icon, color, title }) => {
  const colors = {
    yellow: 'bg-yellow-500 hover:bg-yellow-600',
    red: 'bg-red-500 hover:bg-red-600',
    indigo: 'bg-indigo-500 hover:bg-indigo-600',
  };
  
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-full text-white ${colors[color]} transition`}
      title={title}
    >
      {icon}
    </button>
  );
};

const PaginationButton = ({ onClick, disabled, text, right = false }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`px-4 py-2 border rounded-md ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'} flex items-center space-x-1 ${right ? 'flex-row-reverse' : ''}`}
  >
    <span>{text}</span>
  </button>
);