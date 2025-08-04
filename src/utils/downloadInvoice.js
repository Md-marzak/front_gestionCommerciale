import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const downloadInvoicePdf = (vente) => {
  try {
    // Initialisation du document
    const doc = new jsPDF();

    // Couleurs
    const primaryColor = [52, 152, 219];
    const darkColor = [44, 62, 80];
    const lightColor = [236, 240, 241];

    // Fonction helper pour les nombres
    const safeNumber = (value, decimals = 2) => {
      const num = Number(value);
      return isNaN(num) ? 0 : parseFloat(num.toFixed(decimals));
    };

    // Sécurisation des données
    const invoiceData = {
      id: vente?.id || "N/A",
      date: vente?.createdAt ? new Date(vente.createdAt) : new Date(),
      client: {
        name: vente?.client?.nom || "Client non spécifié",
        phone: vente?.client?.telephone || "N/A"
      },
      //paymentMethod: vente?.payment?.paymentMethod || "Non spécifié",
      totalTTC: safeNumber(vente?.totalTTC),
      items: (vente?.items || []).map(item => ({
        designation: item?.product?.designation || "Produit inconnu",
        quantity: safeNumber(item?.quantity, 0),
        price: safeNumber(item?.priceTTC),
        total: safeNumber(item?.total)
      }))
    };

    // Calcul des totaux
    const totalHT = invoiceData.totalTTC * 0.8;
    const tvaAmount = invoiceData.totalTTC * 0.2;

    // En-tête
    doc.setFontSize(24);
    doc.setTextColor(...primaryColor);
    doc.text("GlacePro", 105, 20, { align: "center" });

    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.5);
    doc.line(20, 25, 190, 25);

    // Titre facture
    doc.setFontSize(18);
    doc.setTextColor(...darkColor);
    doc.text("FACTURE", 105, 35, { align: "center" });

    // Informations facture
    doc.setFontSize(10);
    doc.setTextColor(100);
    
    // Colonne gauche
    doc.text(`N° Facture: ${invoiceData.id}`, 20, 50);
    doc.text(`Date: ${invoiceData.date.toLocaleDateString()}`, 20, 55);
    
    // Colonne droite
    doc.text(`Client: ${invoiceData.client.name}`, 130, 50);
    doc.text(`Tél: ${invoiceData.client.phone}`, 130, 55);

    // Tableau des produits
    const tableData = invoiceData.items.map((item, index) => [
      index + 1,
      item.designation,
      item.quantity,
      `${item.price.toFixed(2)} dh`,
      `${item.total.toFixed(2)} dh`
    ]);

    autoTable(doc, {
      startY: 70,
      head: [['#', 'Désignation', 'Qte', 'Prix U.', 'Total']],
      body: tableData,
      headStyles: {
        fillColor: darkColor,
        textColor: 255,
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: lightColor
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
    doc.setFontSize(12);
    doc.setTextColor(...darkColor);
    
    doc.text("Total HT:", 130, finalY);
    doc.text(`${totalHT.toFixed(2)} dh`, 170, finalY, { align: "right" });
    
    doc.text("TVA (20%):", 130, finalY + 5);
    doc.text(`${tvaAmount.toFixed(2)} dh`, 170, finalY + 5, { align: "right" });
    
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text("Total TTC:", 110, finalY + 15);
    doc.text(`${invoiceData.totalTTC.toFixed(2)} dh`, 170, finalY + 15, { align: "right" });

    // Méthode de paiement
    // doc.setFontSize(10);
    // doc.setTextColor(100);
    // doc.text(`Méthode de paiement: ${invoiceData.paymentMethod}`, 20, finalY + 25);

    // Pied de page
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text("Merci pour votre confiance !", 105, 280, { align: "center" });
    doc.text("GlacePro - 123 Rue des Glaciers - 75000 Casablanca - Tél: 05 23 45 67 89", 105, 285, { align: "center" });

    // Ligne de séparation
    doc.setDrawColor(200);
    doc.line(20, 275, 190, 275);

    // Génération du PDF
    doc.save(`facture-glacepro-${invoiceData.id}.pdf`);

  } catch (error) {
    console.error("Erreur lors de la génération du PDF:", error);
    alert("Une erreur est survenue lors de la génération de la facture");
  }
};