// ==================== EXPORT PDF ====================
function exportProjectPDF(index) {
    const project = projects[index];
    if (!project) return;
    const doc = new window.jspdf.jsPDF();
    doc.setFontSize(18);
    doc.text("Dimensionspro - Fiche Projet", 20, 20);
    doc.setFontSize(12);
    doc.text(`Nom: ${project.name || 'Sans nom'}`, 20, 35);
    doc.text(`Type: ${project.type || ''}`, 20, 45);
    doc.text(`Maître d'ouvrage: ${project.maitre || ''}`, 20, 55);
    doc.text(`Lieu: ${project.lieu || ''}`, 20, 65);
    doc.text(`Phase: ${project.phase || ''}`, 20, 75);
    doc.text(`Date: ${new Date(project.created || Date.now()).toLocaleDateString('fr-FR')}`, 20, 85);
    if (project.plans && project.plans.length > 0) {
        doc.text("Documents PDF:", 20, 100);
        project.plans.forEach((plan, i) => { doc.text(`- ${plan.name}`, 25, 110 + (i * 8)); });
    }
    const safeName = (project.name || 'projet').replace(/[^a-z0-9]/gi, '_');
    doc.save(`Projet_${safeName}.pdf`);
}

// Téléchargement PDF (support IndexedDB + ancien format)
async function downloadBase64PDF(base64DataOrProjectId, filenameOrPlanName, isFromIndexedDB = false) {
    try {
        let base64Data = base64DataOrProjectId;

        if (isFromIndexedDB) {
            const record = await getPDFFromIndexedDB(base64DataOrProjectId, filenameOrPlanName);
            if (!record || !record.base64) {
                alert("PDF introuvable dans le stockage sécurisé.");
                return;
            }
            base64Data = record.base64;
        }

        const byteCharacters = atob(base64Data.split(',')[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filenameOrPlanName || 'document.pdf';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch (e) {
        alert("Erreur lors du téléchargement du PDF.");
        console.error(e);
    }
}
