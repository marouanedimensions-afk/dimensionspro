// ==================== SHOW PROJECT DETAILS (PLANNING) ====================
function showProjectDetails(projectId) {
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    const project = allPlanning.find(p => p.id === projectId); if (!project) return;
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const assignedNames = project.assignedProfiles.map(id => { 
        const p = profiles.find(pr => pr.id === id); 
        return p ? (p.nom || p.name) : 'Inconnu'; 
    });
    let allPersonalTasks = [];
    project.assignedProfiles.forEach(profileId => {
        const profileTasks = JSON.parse(localStorage.getItem('dimensionspro_personal_tasks_' + profileId) || '[]');
        const projectTasks = profileTasks.filter(t => t.projectId === projectId);
        projectTasks.forEach(task => { 
            const profile = profiles.find(p => p.id === profileId); 
            allPersonalTasks.push({ ...task, profileName: profile ? (profile.nom || profile.name) : 'Inconnu' }); 
        });
    });
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/90 z-[99999] flex items-center justify-center';
    modal.innerHTML = `<div class="glass rounded-3xl p-8 w-full max-w-2xl border border-zinc-700 max-h-[90vh] overflow-auto"><div class="flex justify-between items-center mb-6"><h3 class="text-2xl font-bold">${project.projectName}</h3><div class="flex items-center gap-x-3"><button onclick="deleteProjectFromPlanning('${projectId}'); this.closest('.fixed').remove();" class="text-red-400 hover:text-red-500"><i class="fa-solid fa-trash text-xl"></i></button><button onclick="this.closest('.fixed').remove()" class="text-zinc-400 hover:text-zinc-600"><i class="fa-solid fa-times text-2xl"></i></button></div></div><div class="mb-6"><div class="text-sm text-zinc-400">Date</div><div class="flex items-center gap-x-3"><div class="font-semibold">${new Date(project.date).toLocaleDateString('fr-FR')}</div><button onclick="changeProjectDate('${projectId}', this)" class="text-xs bg-orange-500 px-3 py-1 rounded-full flex items-center gap-x-1"><i class="fa-solid fa-edit"></i> <span>Changer date</span></button></div></div><div class="mb-8"><div class="flex justify-between items-center mb-3"><div class="text-sm text-zinc-400">Profils assignés (${project.assignedProfiles.length})</div><button onclick="addProfileToProject('${projectId}', this)" class="px-4 py-2 bg-orange-500 text-white text-sm rounded-2xl flex items-center gap-x-2"><i class="fa-solid fa-plus"></i> <span>Ajouter profil</span></button></div><div class="flex flex-wrap gap-2">${project.assignedProfiles.map(profileId => { const p = profiles.find(pr => pr.id === profileId); const name = p ? (p.nom || p.name) : 'Inconnu'; return `<div class="bg-zinc-900 px-4 py-1 rounded-full text-sm flex items-center gap-x-2"><span>${name}</span><button onclick="removeProfileFromProject('${projectId}', '${profileId}', this)" class="text-red-400 hover:text-red-500"><i class="fa-solid fa-times"></i></button></div>`; }).join('')}</div></div><div><div class="text-sm text-zinc-400 mb-3">Tâches de l'équipe</div>${allPersonalTasks.length > 0 ? allPersonalTasks.map(task => `<div class="flex items-center justify-between bg-zinc-900 rounded-2xl px-4 py-3 mb-2"><div class="flex items-center gap-x-3"><div class="text-xs bg-orange-500 px-2 py-0.5 rounded">${task.profileName}</div><span class="${task.done ? 'line-through text-zinc-500' : ''}">${task.text}</span></div>${task.done ? '<i class="fa-solid fa-check text-emerald-400"></i>' : ''}</div>`).join('') : '<p class="text-zinc-500 italic">Aucune tâche personnelle</p>'}</div></div>`;
    document.body.appendChild(modal);
}

function deleteProjectFromPlanning(projectId) { 
    if (!confirm("Supprimer définitivement ce projet du calendrier ?")) return; 
    let allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]'); 
    allPlanning = allPlanning.filter(p => p.id !== projectId); 
    localStorage.setItem('dimensionspro_all_planning', JSON.stringify(allPlanning)); 
    projects = projects.filter(p => p.id !== projectId); 
    saveProjects(); 
    renderPlanning(); 
}

function changeProjectDate(projectId, buttonElement) {
    const newDate = prompt("Nouvelle date (format: AAAA-MM-JJ) :"); if (!newDate) return;
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    const projectIndex = allPlanning.findIndex(p => p.id === projectId); if (projectIndex === -1) return;
    allPlanning[projectIndex].date = newDate;
    const date = new Date(newDate); allPlanning[projectIndex].year = date.getFullYear(); allPlanning[projectIndex].month = date.getMonth(); allPlanning[projectIndex].day = date.getDate();
    localStorage.setItem('dimensionspro_all_planning', JSON.stringify(allPlanning));
    buttonElement.closest('.fixed').remove(); renderPlanning();
}

function addProfileToProject(projectId, buttonElement) {
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    const projectIndex = allPlanning.findIndex(p => p.id === projectId); if (projectIndex === -1) return;
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const availableProfiles = profiles.filter(p => !allPlanning[projectIndex].assignedProfiles.includes(p.id));
    if (availableProfiles.length === 0) { alert("Tous les profils sont déjà assignés à ce projet"); return; }
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/90 z-[99999] flex items-center justify-center';
    modal.innerHTML = `<div class="glass rounded-3xl p-8 w-full max-w-md border border-zinc-700"><div class="flex justify-between items-center mb-6"><h3 class="text-xl font-bold">Ajouter des profils</h3><button onclick="this.closest('.fixed').remove()" class="text-zinc-400 hover:text-zinc-600"><i class="fa-solid fa-times text-2xl"></i></button></div><div class="max-h-[300px] overflow-auto border border-zinc-700 rounded-2xl p-4 bg-zinc-900 mb-6" id="add-profiles-list">${availableProfiles.map(profile => { const name = profile.nom || profile.name; return `<div class="flex items-center gap-x-3 p-3 hover:bg-zinc-800 rounded-xl cursor-pointer"><input type="checkbox" id="add-profile-${profile.id}" value="${profile.id}" class="w-5 h-5 accent-orange-500"><label for="add-profile-${profile.id}" class="flex-1 cursor-pointer"><div class="font-medium">${name}</div></label></div>`; }).join('')}</div><button onclick="confirmAddProfiles('${projectId}', this)" class="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl">Ajouter les profils sélectionnés</button></div>`;
    document.body.appendChild(modal);
}

function confirmAddProfiles(projectId, buttonElement) {
    const checkboxes = document.querySelectorAll('#add-profiles-list input[type="checkbox"]:checked');
    const selectedProfileIds = Array.from(checkboxes).map(cb => cb.value);
    if (selectedProfileIds.length === 0) { alert("Veuillez sélectionner au moins un profil"); return; }
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    const projectIndex = allPlanning.findIndex(p => p.id === projectId); if (projectIndex === -1) return;
    selectedProfileIds.forEach(profileId => {
        if (!allPlanning[projectIndex].assignedProfiles.includes(profileId)) {
            allPlanning[projectIndex].assignedProfiles.push(profileId);
            sendNotification(profileId, `Tu as été ajouté au projet "${allPlanning[projectIndex].projectName}"`);
        }
    });
    localStorage.setItem('dimensionspro_all_planning', JSON.stringify(allPlanning));

    // Mettre à jour le badge si besoin
    if (selectedProfileIds.includes(currentProfile)) {
        updateNotificationBadge();
    }

    buttonElement.closest('.fixed').remove(); showProjectDetails(projectId);
}

function removeProfileFromProject(projectId, profileId, buttonElement) {
    if (!confirm("Retirer ce profil du projet ?")) return;
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    const projectIndex = allPlanning.findIndex(p => p.id === projectId); if (projectIndex === -1) return;
    allPlanning[projectIndex].assignedProfiles = allPlanning[projectIndex].assignedProfiles.filter(id => id !== profileId);
    localStorage.setItem('dimensionspro_all_planning', JSON.stringify(allPlanning));
    buttonElement.closest('.fixed').remove(); showProjectDetails(projectId);
}
