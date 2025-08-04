// components/AdminObjectifForm.js
import { useState } from 'react';
import axios from '../services/api';

export default function AdminObjectifForm() {
  const [userId, setUserId] = useState('');
  const [mois, setMois] = useState('');
  const [montant, setMontant] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/objectifs', { userId, mois, montant });
      alert('Objectif ajouté avec succès');
    } catch (error) {
      console.error(error);
      alert('Erreur lors de l\'ajout de l\'objectif');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="number" placeholder="ID Vendeur" value={userId} onChange={(e) => setUserId(e.target.value)} required />
      <input type="month" value={mois} onChange={(e) => setMois(e.target.value)} required />
      <input type="number" placeholder="Montant Objectif" value={montant} onChange={(e) => setMontant(e.target.value)} required />
      <button type="submit">Ajouter Objectif</button>
    </form>
  );
}
