import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { 
  FaHome, FaUser, FaShoppingCart, FaBox, 
  FaFileInvoice, FaSignOutAlt, FaDownload,
  FaCalendarAlt, FaUserCircle, FaReceipt,
  FaTruck, FaCheckCircle
} from 'react-icons/fa';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ToutesVentes = () => {
  const [ventes, setVentes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Couleurs du thème (indigo)
  const colors = {
    primary: [79, 70, 229], // indigo-600
    dark: [55, 65, 81],     // gray-700
    light: [243, 244, 246]  // gray-100
  };

  useEffect(() => {
    const fetchVentesLivrees = async () => {
      try {
        const res = await axios.get('http://localhost:3000/sales/livraisons', { 
          withCredentials: true 
        });
        setVentes(res.data);
      } catch (err) {
        console.error('Erreur de chargement des ventes livrées', err);
        Swal.fire('Erreur', 'Impossible de charger les ventes livrées', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchVentesLivrees();
  }, []);

  const handleLogout = async () => {
    try {
      await axios.get('/auth/logout', { withCredentials: true });
      navigate('/login');
    } catch (err) {
      Swal.fire('Erreur', 'Problème lors de la déconnexion', 'error');
    }
  };

  const downloadInvoicePdf = (vente) => {
    try {
      const doc = new jsPDF();

      // En-tête
      doc.setFontSize(24);
      doc.setTextColor(...colors.primary);
      doc.text("GlacePro", 105, 20, { align: "center" });

      doc.setDrawColor(...colors.primary);
      doc.setLineWidth(0.5);
      doc.line(20, 25, 190, 25);

      // Titre facture
      doc.setFontSize(18);
      doc.setTextColor(...colors.dark);
      doc.text("FACTURE", 105, 35, { align: "center" });

      // Informations facture
      doc.setFontSize(10);
      doc.setTextColor(100);
      
      // Colonne gauche
      doc.text(`N° Facture: ${vente.id || "N/A"}`, 20, 50);
      doc.text(`Date: ${new Date(vente.createdAt).toLocaleDateString('fr-FR')}`, 20, 55);
      
      // Colonne droite
      doc.text(`Client: ${vente.client?.nom || "Client non spécifié"}`, 130, 50);
      doc.text(`Tél: ${vente.client?.telephone || "N/A"}`, 130, 55);

      // Tableau des produits
      const tableData = (vente.items || []).map((item, index) => [
        index + 1,
        item.product?.designation || "Produit inconnu",
        item.quantity || 0,
        `${Number(item.priceTTC || 0).toFixed(2)} dh`,
        `${Number(item.total || 0).toFixed(2)} dh`
      ]);

      autoTable(doc, {
        startY: 70,
        head: [['#', 'Désignation', 'Qte', 'Prix U.', 'Total']],
        body: tableData,
        headStyles: {
          fillColor: colors.dark,
          textColor: 255,
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: colors.light
        },
        margin: { horizontal: 20 },
        styles: {
          cellPadding: 3,
          fontSize: 10,
          valign: 'middle'
        },
        columnStyles: {
          0: { cellWidth: 10 },
          1: { cellWidth: 80 },
          2: { cellWidth: 20, halign: 'center' },
          3: { cellWidth: 30, halign: 'right' },
          4: { cellWidth: 30, halign: 'right' }
        }
      });

      // Totaux
      const finalY = doc.lastAutoTable.finalY + 15;
      const totalTTC = Number(vente.totalTTC || 0);
      const totalHT = totalTTC * 0.8;
      const tvaAmount = totalTTC * 0.2;

      doc.setFontSize(12);
      doc.setTextColor(...colors.dark);
      
      doc.text("Total HT:", 130, finalY);
      doc.text(`${totalHT.toFixed(2)} dh`, 170, finalY, { align: "right" });
      
      doc.text("TVA (20%):", 130, finalY + 5);
      doc.text(`${tvaAmount.toFixed(2)} dh`, 170, finalY + 5, { align: "right" });
      
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text("Total TTC:", 110, finalY + 15);
      doc.text(`${totalTTC.toFixed(2)} dh`, 170, finalY + 15, { align: "right" });

      // Pied de page
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text("Merci pour votre confiance !", 105, 280, { align: "center" });
      doc.text("GlacePro - 123 Rue des Glaciers - 75000 Casablanca - Tél: 05 23 45 67 89", 105, 285, { align: "center" });

      // Génération du PDF
      doc.save(`facture_${vente.id}.pdf`);

    } catch (error) {
      console.error("Erreur génération facture:", error);
      Swal.fire('Erreur', 'Échec de la génération du PDF', 'error');
    }
  };

  const downloadLivraisonPdf = (vente) => {
    try {
      const doc = new jsPDF();

      // En-tête
      doc.setFontSize(24);
      doc.setTextColor(...colors.primary);
      doc.text("GlacePro", 105, 20, { align: "center" });

      doc.setDrawColor(...colors.primary);
      doc.setLineWidth(0.5);
      doc.line(20, 25, 190, 25);

      // Titre bon de livraison
      doc.setFontSize(18);
      doc.setTextColor(...colors.dark);
      doc.text("BON DE LIVRAISON", 105, 35, { align: "center" });

      // Informations
      doc.setFontSize(10);
      doc.setTextColor(100);
      
      // Colonne gauche
      doc.text(`N° Bon: ${vente.bonLivraison?.id || "N/A"}`, 20, 50);
      doc.text(`Date: ${new Date(vente.bonLivraison?.date || new Date()).toLocaleDateString('fr-FR')}`, 20, 55);
      doc.text(`N° Commande: ${vente.id || "N/A"}`, 20, 60);
      
      // Colonne droite
      doc.text(`Client: ${vente.client?.nom || "Client non spécifié"}`, 130, 50);
      doc.text(`Adresse: ${vente.client?.adresse || "Adresse non spécifiée"}`, 130, 55);
      doc.text(`Tél: ${vente.client?.telephone || "N/A"}`, 130, 60);

      // Tableau des produits
      const tableData = (vente.items || []).map((item, index) => [
        index + 1,
        item.product?.designation || "Produit inconnu",
        item.quantity || 0,
        `${Number(item.priceTTC || 0).toFixed(2)} dh`
      ]);

      autoTable(doc, {
        startY: 70,
        head: [['#', 'Désignation', 'Qte', 'Prix U.']],
        body: tableData,
        headStyles: {
          fillColor: colors.dark,
          textColor: 255,
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: colors.light
        },
        margin: { horizontal: 20 },
        styles: {
          cellPadding: 3,
          fontSize: 10,
          valign: 'middle'
        },
        columnStyles: {
          0: { cellWidth: 10 },
          1: { cellWidth: 100 },
          2: { cellWidth: 20, halign: 'center' },
          3: { cellWidth: 30, halign: 'right' }
        }
      });

      // Signature
      const finalY = doc.lastAutoTable.finalY + 20;
      doc.setFontSize(10);
      doc.setTextColor(100);
      
      doc.text("Signature client:", 40, finalY);
      doc.text("Signature responsable:", 130, finalY);
      
      doc.line(40, finalY + 5, 90, finalY + 5);
      doc.line(130, finalY + 5, 180, finalY + 5);

      // Statut
      doc.setFontSize(12);
      doc.setTextColor(...colors.primary);
      doc.text(`Statut: ${(vente.bonLivraison?.statut || "livrée").toUpperCase()}`, 105, finalY + 15, { align: "center" });

      // Pied de page
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text("Merci pour votre confiance !", 105, 280, { align: "center" });
      doc.text("GlacePro - 123 Rue des Glaciers - 75000 Casablanca - Tél: 05 23 45 67 89", 105, 285, { align: "center" });

      // Génération du PDF
      doc.save(`bon_livraison_${vente.id}.pdf`);

    } catch (error) {
      console.error("Erreur génération bon livraison:", error);
      Swal.fire('Erreur', 'Échec de la génération du PDF', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-3 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center space-x-2">
          <FaFileInvoice className="text-indigo-600 text-xl" />
          <span className="text-xl font-bold text-gray-800">Gestion Commerciale</span>
        </div>
        
        <div className="hidden md:flex space-x-1">
          <NavLink to="/accueil" icon={<FaHome />} text="Accueil" />
          <NavLink to="/client" icon={<FaUser />} text="Clients" />
          <NavLink to="/vente" icon={<FaShoppingCart />} text="Ventes" />
          <NavLink to="/produit" icon={<FaBox />} text="Produits" />
          <NavLink to="/toutevente" icon={<FaFileInvoice />} text="Factures" active />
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
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <FaFileInvoice className="text-indigo-500" />
            <span>Factures des Ventes Livrées</span>
          </h1>
          <div className="mt-4 md:mt-0 text-sm text-gray-600 flex items-center gap-2">
            <FaCalendarAlt />
            <span>{new Date().toLocaleDateString('fr-FR')}</span>
          </div>
        </div>

        {ventes.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <FaFileInvoice className="text-gray-400 text-xl" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">Aucune facture disponible</h3>
            <p className="text-gray-600">Aucune vente n'a été marquée comme livrée</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ventes.map((vente) => (
              <div
                key={vente.id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition overflow-hidden border border-gray-100"
              >
                <div className="p-5 border-b border-gray-100 bg-indigo-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-lg font-bold text-indigo-700 flex items-center gap-2">
                        <FaCheckCircle />
                        <span>Facture #{vente.id}</span>
                      </h2>
                      <p className="text-xs text-indigo-500 mt-1">
                        {new Date(vente.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full">
                      Livrée
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-gray-100 p-2 rounded-full">
                      <FaUserCircle className="text-gray-500" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-800">
                        {vente.client?.nom || 'Client inconnu'}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {vente.client?.telephone || 'Pas de téléphone'}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Produits livrés</h4>
                    <ul className="space-y-2">
                      {vente.items?.map((item, i) => (
                        <li key={i} className="flex justify-between text-sm">
                          <span className="text-gray-700">
                            {item.product?.designation || 'Produit inconnu'}
                          </span>
                          <span className="text-gray-900 font-medium">
                            {item.quantity} × {Number(item.product?.priceTTC || 0).toFixed(2)} DH
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-gray-200 pt-3 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-700">Total TTC</span>
                      <span className="text-lg font-bold text-indigo-700">
                        {Number(vente.totalTTC || 0).toFixed(2)} DH
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 flex gap-2">
                  <button
                    onClick={() => downloadInvoicePdf(vente)}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-md text-sm flex items-center justify-center gap-2 transition"
                  >
                    <FaDownload />
                    Facture
                  </button>
                  <button
                    onClick={() => downloadLivraisonPdf(vente)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md text-sm flex items-center justify-center gap-2 transition"
                  >
                    <FaDownload />
                    Bon Livraison
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const NavLink = ({ to, icon, text, active = false }) => (
  <Link
    to={to}
    className={`flex items-center space-x-2 px-3 py-2 rounded-md transition ${active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
  >
    {icon}
    <span>{text}</span>
  </Link>
);

export default ToutesVentes;