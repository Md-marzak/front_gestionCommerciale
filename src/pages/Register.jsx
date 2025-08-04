import { useState } from 'react';
import axios from '../services/api';
import { Link,useNavigate } from 'react-router-dom';
import loginBackground from '../assets/login.jpg';

export default function Register() {
  const [form, setForm] = useState({
    Nomuser: '',
    Prenomuser: '',
    email: '',
    password: '',
    role: 'vendeur',
  });
  const navigate = useNavigate();


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/auth/register', form, { withCredentials: true });
      alert(res.data.message);
      navigate('/accueil');

    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Arrière-plan dynamique */}
      <div
        className="absolute inset-0 bg-cover bg-center transform scale-110 blur-sm transition-transform duration-1000"
        style={{ backgroundImage: `url(${loginBackground})` }}
      ></div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black opacity-30" />

      {/* Formulaire */}
      <form
        onSubmit={handleSubmit}
        className="relative z-10 bg-white/90 backdrop-blur-md p-8 rounded-2xl shadow-2xl w-full max-w-md space-y-1 animate-fade-in-up"
      >
        <h2 className="text-3xl font-bold text-center text-blue-700">Créer un compte</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700">Nom</label>
          <input
            name="Nomuser"
            placeholder="Votre nom"
            onChange={handleChange}
            className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Prénom</label>
          <input
            name="Prenomuser"
            placeholder="Votre prénom"
            onChange={handleChange}
            className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            name="email"
            type="email"
            placeholder="exemple@email.com"
            onChange={handleChange}
            className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Mot de passe</label>
          <input
            name="password"
            type="password"
            placeholder="********"
            onChange={handleChange}
            className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Rôle</label>
          <select
            name="role"
            onChange={handleChange}
            className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="vendeur">Vendeur</option>
            <option value="caissier">Caissier</option>
             <option value="magasinier">Magasinier</option>

          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-semibold py-2 rounded-md hover:bg-blue-700 transition duration-300"
        >
          S’inscrire
        </button>

        <p className="text-center text-sm text-gray-700">
          Déjà inscrit ?{' '}
          <Link to="/login" className="text-blue-600 hover:underline font-semibold">
            Se connecter
          </Link>
        </p>
      </form>
    </div>
  );
}
