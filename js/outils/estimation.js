// ==================== ESTIMATION ====================
function initEstimation() {
    loadEstimations();

    if (currentEstimationId) {
        const current = estimations.find(e => e.id === currentEstimationId);
        if (current) {
            estimationRows = [...current.rows];
        }
    }

    renderEstimationTabs();
    renderEstimation();
}

// ==================== GESTION MULTI-ESTIMATIONS ====================
function loadEstimations() {
    if (!currentProfile) {
        estimations = [];
        return;
    }
    const key = `dimensionspro_estimations_${currentProfile}`;
    const saved = localStorage.getItem(key);
    if (saved) {
        estimations = JSON.parse(saved);
    } else {
        estimations = [{
            id: 'est_' + Date.now(),
            name: 'Tableau Principal',
            rows: []
        }];
        localStorage.setItem(key, JSON.stringify(estimations));
    }

    if (!currentEstimationId && estimations.length > 0) {
        currentEstimationId = estimations[0].id;
    }
}

function saveEstimations() {
    if (!currentProfile) return;
    const key = `dimensionspro_estimations_${currentProfile}`;
    localStorage.setItem(key, JSON.stringify(estimations));
}

function saveCurrentEstimation() {
    if (!currentEstimationId) return;
    const index = estimations.findIndex(e => e.id === currentEstimationId);
    if (index !== -1) {
        estimations[index].rows = [...estimationRows];
        saveEstimations();
    }
}

function renderEstimationTabs() {
    const container = document.getElementById('estimation-tabs');
    if (!container) return;
    container.innerHTML = '';

    estimations.forEach(est => {
        const isActive = est.id === currentEstimationId;
        const tab = document.createElement('div');
        tab.className = `flex items-center gap-x-2 px-4 py-2 rounded-2xl cursor-pointer transition-all text-sm font-medium whitespace-nowrap ${
            isActive 
                ? 'bg-orange-500 text-white' 
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
        }`;

        tab.innerHTML = `
            <span onclick="switchEstimation('${est.id}')">${est.name}</span>
            <button onclick="event.stopImmediatePropagation(); renameEstimation('${est.id}')" class="ml-1 text-xs opacity-70 hover:opacity-100">
                <i class="fa-solid fa-edit"></i>
            </button>
        `;
        container.appendChild(tab);
    });
}

function switchEstimation(estimationId) {
    // Sauvegarder l'ancien avant de changer
    saveCurrentEstimation();

    currentEstimationId = estimationId;
    const est = estimations.find(e => e.id === estimationId);
    if (est) {
        estimationRows = [...est.rows];
    }
    renderEstimationTabs();
    renderEstimation();
}

function addNewEstimation() {
    const newEst = {
        id: 'est_' + Date.now(),
        name: `Tableau ${estimations.length + 1}`,
        rows: []
    };
    estimations.push(newEst);
    saveEstimations();

    // Basculer vers le nouveau
    switchEstimation(newEst.id);
}

function renameEstimation(estimationId) {
    const est = estimations.find(e => e.id === estimationId);
    if (!est) return;

    const newName = prompt("Nouveau nom du tableau :", est.name);
    if (newName && newName.trim() !== '') {
        est.name = newName.trim();
        saveEstimations();
        renderEstimationTabs();
    }
}

function deleteCurrentEstimation() {
    if (!currentEstimationId) return;
    if (!confirm("Supprimer ce tableau d'estimation ?")) return;

    estimations = estimations.filter(e => e.id !== currentEstimationId);

    if (estimations.length === 0) {
        // Recréer un tableau vide
        const newEst = { id: 'est_' + Date.now(), name: 'Tableau 1', rows: [] };
        estimations.push(newEst);
        currentEstimationId = newEst.id;
        estimationRows = [];
    } else {
        currentEstimationId = estimations[0].id;
        estimationRows = [...estimations[0].rows];
    }

    saveEstimations();
    renderEstimationTabs();
    renderEstimation();
}

// ==================== EXPORT ====================
function exportEstimationToPDF() {
    if (!currentEstimationId || estimationRows.length === 0) {
        alert("Aucune donnée à exporter.");
        return;
    }

    const est = estimations.find(e => e.id === currentEstimationId);
    const doc = new window.jspdf.jsPDF();

    doc.setFontSize(18);
    doc.text("Estimation des Travaux - " + est.name, 20, 20);
    doc.setFontSize(11);
    doc.text("Date : " + new Date().toLocaleDateString('fr-FR'), 20, 28);

    let y = 40;
    doc.setFontSize(10);

    // En-têtes
    doc.text("Désignation", 20, y);
    doc.text("Unité", 90, y);
    doc.text("Qté", 115, y);
    doc.text("Prix U.", 135, y);
    doc.text("Montant", 165, y);
    y += 8;

    estimationRows.forEach(row => {
        const montant = row.quantite * row.prix;
        doc.text(row.designation.substring(0, 35), 20, y);
        doc.text(row.unite, 90, y);
        doc.text(String(row.quantite), 115, y);
        doc.text(row.prix.toLocaleString('fr-FR'), 135, y);
        doc.text(montant.toLocaleString('fr-FR'), 165, y);
        y += 7;
    });

    // Total
    y += 5;
    doc.setFontSize(12);
    doc.text("TOTAL : " + document.getElementById('estimation-total').innerText + " MAD", 20, y);

    doc.save(`Estimation_${est.name.replace(/\s+/g, '_')}.pdf`);
}

function exportEstimationToExcel() {
    if (!currentEstimationId || estimationRows.length === 0) {
        alert("Aucune donnée à exporter.");
        return;
    }

    const est = estimations.find(e => e.id === currentEstimationId);
    let csv = "Désignation,Unité,Quantité,Prix unitaire,Montant\n";

    estimationRows.forEach(row => {
        const montant = row.quantite * row.prix;
        csv += `"${row.designation}","${row.unite}",${row.quantite},${row.prix},${montant}\n`;
    });

    const total = document.getElementById('estimation-total').innerText.replace(/\s/g, '');
    csv += `\nTOTAL,,,"${total} MAD"\n`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Estimation_${est.name.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}
