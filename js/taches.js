// ==================== MES TÂCHES ====================
function renderMyTasks() {
    const container = document.getElementById('my-tasks-content'); container.innerHTML = '';
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');

    // Grouper par nom de projet
    const grouped = {};
    allPlanning.forEach(p => {
        if (p.assignedProfiles && p.assignedProfiles.includes(currentProfile) && p.date && !isNaN(new Date(p.date).getTime())) {
            if (!grouped[p.projectName]) {
                grouped[p.projectName] = [];
            }
            grouped[p.projectName].push(p);
        }
    });

    const projectNames = Object.keys(grouped);

    if (projectNames.length === 0) {
        container.innerHTML = `<div class="text-center py-12"><i class="fa-solid fa-tasks text-6xl text-zinc-700 mb-4"></i><p class="text-xl text-zinc-400">Aucun projet assigné</p><p class="text-sm text-zinc-500 mt-2">Tu seras notifié quand on t'ajoutera à un projet</p></div>`;
        return;
    }

    projectNames.forEach(projectName => {
        const days = grouped[projectName];
        const sortedDays = days.sort((a, b) => new Date(a.date) - new Date(b.date));

        const card = document.createElement('div');
        card.className = 'glass rounded-3xl p-6 border border-zinc-800 mb-4 cursor-pointer hover:border-orange-500 transition-all';
        card.innerHTML = `
            <div class="flex justify-between items-start">
                <div>
                    <h4 class="font-bold text-xl">${projectName}</h4>
                    <div class="text-sm text-zinc-400 mt-1">${sortedDays.length} jour(s) planifié(s)</div>
                </div>
                <button onclick="event.stopImmediatePropagation(); showProjectDaysModal('${projectName}')" 
                        class="px-4 py-2 bg-emerald-600 text-white text-sm rounded-2xl flex items-center gap-x-2">
                    <i class="fa-solid fa-calendar"></i> 
                    <span>Voir les jours</span>
                </button>
            </div>
        `;
        card.onclick = () => showProjectDaysModal(projectName);
        container.appendChild(card);
    });
}

// Afficher les jours d'un projet avec tâches par jour
function showProjectDaysModal(projectName) {
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    const myDays = allPlanning
        .filter(p => p.projectName === projectName && p.assignedProfiles && p.assignedProfiles.includes(currentProfile))
        .sort((a, b) => new Date(a.date) - new Date(b.date));

    const personalTasks = JSON.parse(localStorage.getItem('dimensionspro_personal_tasks_' + currentProfile) || '[]');

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/90 z-[99999] flex items-center justify-center p-4';

    let html = `
        <div class="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-auto">
            <div class="p-6 border-b flex justify-between items-center">
                <div>
                    <h3 class="text-2xl font-bold text-zinc-900">${projectName}</h3>
                    <p class="text-zinc-500">${myDays.length} jours planifiés</p>
                </div>
                <button onclick="this.closest('.fixed').remove()" class="text-3xl text-zinc-400 hover:text-zinc-600">×</button>
            </div>
            <div class="p-6 space-y-6">
    `;

    myDays.forEach(day => {
        const dayTasks = personalTasks.filter(t => t.projectId === day.id);
        const dateStr = new Date(day.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

        html += `
            <div class="border border-zinc-200 rounded-2xl p-5">
                <div class="flex justify-between items-center mb-4">
                    <div class="font-semibold text-lg text-zinc-800">${dateStr}</div>
                    <button onclick="addPersonalTaskToDay('${day.id}', this)" class="px-4 py-1.5 bg-emerald-600 text-white text-sm rounded-xl flex items-center gap-x-2">
                        <i class="fa-solid fa-plus"></i> <span>Ajouter tâche</span>
                    </button>
                </div>

                <div class="space-y-2">
                    ${dayTasks.length > 0 ? dayTasks.map(task => `
                        <div class="flex items-center justify-between bg-zinc-50 rounded-xl px-4 py-3">
                            <div class="flex items-center gap-x-3">
                                <input type="checkbox" ${task.done ? 'checked' : ''} 
                                       onchange="togglePersonalTask('${day.id}', '${task.id}', this.checked)" 
                                       class="w-5 h-5 accent-orange-500">
                                <span class="${task.done ? 'line-through text-zinc-400' : 'text-zinc-800'}">${task.text}</span>
                            </div>
                            <button onclick="deletePersonalTaskFromDay('${day.id}', '${task.id}', this)" class="text-red-400 hover:text-red-600">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    `).join('') : `<p class="text-sm text-zinc-400 italic py-2">Aucune tâche pour ce jour</p>`}
                </div>
            </div>
        `;
    });

    html += `</div></div>`;
    modal.innerHTML = html;
    document.body.appendChild(modal);
}

// Ajouter une tâche à un jour spécifique
function addPersonalTaskToDay(planningId, btn) {
    const text = prompt("Description de ta tâche pour ce jour :");
    if (!text) return;

    const personalTasks = JSON.parse(localStorage.getItem('dimensionspro_personal_tasks_' + currentProfile) || '[]');
    personalTasks.push({
        id: Date.now(),
        projectId: planningId,
        text: text,
        done: false,
        created: new Date().toISOString()
    });
    localStorage.setItem('dimensionspro_personal_tasks_' + currentProfile, JSON.stringify(personalTasks));

    // Recharger la modale
    btn.closest('.fixed').remove();
    // Trouver le nom du projet pour réouvrir la bonne modale
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    const day = allPlanning.find(p => p.id === planningId);
    if (day) {
        setTimeout(() => showProjectDaysModal(day.projectName), 100);
    }
}

function togglePersonalTask(projectId, taskId, done) {
    const personalTasks = JSON.parse(localStorage.getItem('dimensionspro_personal_tasks_' + currentProfile) || '[]');
    const task = personalTasks.find(t => t.id == taskId && t.projectId === projectId);
    if (task) task.done = done;
    localStorage.setItem('dimensionspro_personal_tasks_' + currentProfile, JSON.stringify(personalTasks));
    // Re-render the modal would be better, but for simplicity we refresh the whole tab
    renderMyTasks();
}

function deletePersonalTaskFromDay(projectId, taskId, element) {
    if (!confirm("Supprimer cette tâche ?")) return;
    const personalTasks = JSON.parse(localStorage.getItem('dimensionspro_personal_tasks_' + currentProfile) || '[]');
    const newTasks = personalTasks.filter(t => !(t.id == taskId && t.projectId === projectId));
    localStorage.setItem('dimensionspro_personal_tasks_' + currentProfile, JSON.stringify(newTasks));
    element.closest('.fixed').remove();

    // Reopen modal
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    const day = allPlanning.find(p => p.id === projectId);
    if (day) {
        setTimeout(() => showProjectDaysModal(day.projectName), 80);
    }
}

function addPersonalTask(projectId) {
    const text = prompt("Description de ta tâche :"); if (!text) return;
    const personalTasks = JSON.parse(localStorage.getItem('dimensionspro_personal_tasks_' + currentProfile) || '[]');
    personalTasks.push({ id: Date.now(), projectId: projectId, text: text, done: false, created: new Date().toISOString() });
    localStorage.setItem('dimensionspro_personal_tasks_' + currentProfile, JSON.stringify(personalTasks));
    renderMyTasks();
}

function togglePersonalTask(projectId, index, done) {
    const personalTasks = JSON.parse(localStorage.getItem('dimensionspro_personal_tasks_' + currentProfile) || '[]');
    let currentIndex = -1;
    personalTasks.forEach((t, i) => { if (t.projectId === projectId) currentIndex++; if (currentIndex === index) personalTasks[i].done = done; });
    localStorage.setItem('dimensionspro_personal_tasks_' + currentProfile, JSON.stringify(personalTasks));
    renderMyTasks();
}

function deletePersonalTask(projectId, taskId) {
    if (!confirm("Supprimer cette tâche ?")) return;
    const personalTasks = JSON.parse(localStorage.getItem('dimensionspro_personal_tasks_' + currentProfile) || '[]');
    const taskIndex = personalTasks.findIndex(t => t.id === taskId && t.projectId === projectId);
    if (taskIndex !== -1) personalTasks.splice(taskIndex, 1);
    localStorage.setItem('dimensionspro_personal_tasks_' + currentProfile, JSON.stringify(personalTasks));
    renderMyTasks();
}

function deleteAllPersonalTasks() {
    if (!confirm("Supprimer TOUTES tes tâches personnelles ?\n\nAttention : cela va aussi te retirer de tous les projets planifiés.")) return;

    // 1. Supprimer toutes les tâches personnelles
    localStorage.removeItem('dimensionspro_personal_tasks_' + currentProfile);

    // 2. Retirer le profil de tous les projets planifiés
    let allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    allPlanning = allPlanning.map(p => {
        if (p.assignedProfiles && p.assignedProfiles.includes(currentProfile)) {
            p.assignedProfiles = p.assignedProfiles.filter(id => id !== currentProfile);
        }
        return p;
    }).filter(p => p.assignedProfiles && p.assignedProfiles.length > 0); // Supprimer les projets qui n'ont plus personne

    localStorage.setItem('dimensionspro_all_planning', JSON.stringify(allPlanning));

    renderMyTasks();

    const toast = document.createElement('div');
    toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-6 py-3 rounded-2xl';
    toast.innerHTML = `✅ Toutes tes tâches ont été supprimées et tu as été retiré des projets.`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}
