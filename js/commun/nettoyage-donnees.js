// Nettoyage des données orphelines (projets supprimés mais encore dans la planification)
function cleanupOrphanedData() {
    try {
        let projectsData = JSON.parse(localStorage.getItem('dimensionspro_all_projects') || '[]');
        const projectNames = new Set(projectsData.map(p => p.name).filter(n => n && n.trim() !== ''));

        let planningData = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
        const originalLength = planningData.length;

        planningData = planningData.filter(entry => {
            if (!entry.projectName || typeof entry.projectName !== 'string' || entry.projectName.trim() === '') return false;
            if (!projectNames.has(entry.projectName)) return false;
            if (entry.projectName.trim().length < 3) return false;
            return true;
        });

        if (planningData.length !== originalLength) {
            localStorage.setItem('dimensionspro_all_planning', JSON.stringify(planningData));
            console.log(`[Cleanup] ${originalLength - planningData.length} entrées orphelines supprimées.`);
        }

        const cleanProjects = projectsData.filter(p => p.name && p.name.trim().length >= 2);
        if (cleanProjects.length !== projectsData.length) {
            localStorage.setItem('dimensionspro_all_projects', JSON.stringify(cleanProjects));
        }

    } catch (e) {
        console.error("Erreur cleanup:", e);
    }
}

// Fonction manuelle pour nettoyer la planification (appelée par le bouton)
function forceCleanupPlanning() {
    if (!confirm("Nettoyer la planification ?\n\nCela va supprimer tous les projets fantômes et les anciennes entrées de test.")) {
        return;
    }

    let planningData = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    const before = planningData.length;

    // Supprimer toutes les entrées avec des noms suspects ou orphelins
    planningData = planningData.filter(entry => {
        if (!entry.projectName || typeof entry.projectName !== 'string') return false;
        const name = entry.projectName.trim();
        if (name.length < 3) return false;
        if (['ez', 'bat', '141', 'hgku', 'test'].includes(name.toLowerCase())) return false;
        return true;
    });

    localStorage.setItem('dimensionspro_all_planning', JSON.stringify(planningData));

    const removed = before - planningData.length;
    alert(`✅ Nettoyage terminé !\n${removed} entrée(s) supprimée(s).`);

    // Recharger la vue planification
    if (typeof renderPlanning === 'function') renderPlanning();
}
function renderEstimation() {
    const tbody = document.getElementById('estimation-body'); tbody.innerHTML = '';
    let total = 0;
    estimationRows.forEach((row, index) => {
        const montant = row.quantite * row.prix; total += montant;
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-zinc-50 transition-colors';

        tr.innerHTML = `
            <td class="px-6 py-4">
                <input value="${row.designation}" 
                       class="bg-white border border-zinc-300 focus:border-orange-500 rounded-xl px-4 py-2 w-full text-zinc-900 font-medium outline-none"
                       onchange="updateEstimationRow(${index}, 'designation', this.value)">
            </td>
            <td class="px-4 py-4 text-center">
                <input value="${row.unite}" 
                       class="bg-white border border-zinc-300 focus:border-orange-500 rounded-xl px-3 py-2 w-20 text-center text-zinc-900 outline-none"
                       onchange="updateEstimationRow(${index}, 'unite', this.value)">
            </td>
            <td class="px-4 py-4 text-right">
                <input type="number" value="${row.quantite}" 
                       class="bg-white border border-zinc-300 focus:border-orange-500 rounded-xl px-3 py-2 w-24 text-right text-zinc-900 outline-none"
                       onchange="updateEstimationRow(${index}, 'quantite', parseFloat(this.value))">
            </td>
            <td class="px-4 py-4 text-right">
                <input type="number" value="${row.prix}" 
                       class="bg-white border border-zinc-300 focus:border-orange-500 rounded-xl px-3 py-2 w-28 text-right text-zinc-900 outline-none"
                       onchange="updateEstimationRow(${index}, 'prix', parseFloat(this.value))">
            </td>
            <td class="px-6 py-4 text-right font-bold text-emerald-600 text-lg">
                ${montant.toLocaleString('fr-FR')}
            </td>
            <td class="px-4 py-4 text-center">
                <button onclick="deleteEstimationRow(${index})" class="text-red-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-xl transition-all">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    document.getElementById('estimation-total').innerHTML = total.toLocaleString('fr-FR');
}
function updateEstimationRow(index, field, value) { 
    estimationRows[index][field] = value; 
    saveCurrentEstimation();
    renderEstimation(); 
}
function deleteEstimationRow(index) { 
    estimationRows.splice(index, 1); 
    saveCurrentEstimation();
    renderEstimation(); 
}
function addEstimationRow() { 
    if (!currentEstimationId) return;
    estimationRows.push({ designation: "Nouvelle ligne", unite: "m²", quantite: 1, prix: 0 }); 
    saveCurrentEstimation();
    renderEstimation(); 
}
