// components/VendeurObjectifs.js
import { useEffect, useState } from 'react';
import axios from '../services/api';

export default function VendeurObjectifs({ userId }) {
  const [objectifs, setObjectifs] = useState([]);

  useEffect(() => {
    const fetchObjectifs = async () => {
      try {
        const res = await axios.get(`/objectifs/${userId}`);
        setObjectifs(res.data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchObjectifs();
  }, [userId]);

  return (
    <div>
      <h2>Mes Objectifs</h2>
      <ul>
        {objectifs.map((obj, index) => (
          <li key={index}>
            Mois: {obj.mois} - Montant: {obj.montant} DH
          </li>
        ))}
      </ul>
    </div>
  );
}
