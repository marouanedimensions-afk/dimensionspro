// ==================== EDIT PROJECT ====================
function editProjectDirect(index) {
    const p = projects[index]; if (!p) { alert("Erreur: Projet non trouvé"); return; }
    editingIndex = index;

    document.getElementById('edit-modal-name').value = p.name || '';
    document.getElementById('edit-modal-type').value = p.type || 'Résidentiel';
    document.getElementById('edit-modal-maitre').value = p.maitre || '';
    document.getElementById('edit-modal-lieu').value = p.lieu || '';

    const modal = document.getElementById('edit-project-modal');
    modal.classList.remove('hidden'); modal.classList.add('flex');

    setTimeout(() => {
        const container = document.getElementById('edit-modal-profiles-list');
        if (!container) return;
        const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
        container.innerHTML = '';
        profiles.forEach(profile => {
            const displayName = profile.nom || profile.name || 'Utilisateur';
            const div = document.createElement('div');
            div.className = 'flex items-center gap-x-3 p-2 hover:bg-zinc-800 rounded-xl cursor-pointer';
            div.innerHTML = `<input type="checkbox" id="edit-assign-${profile.id}" value="${profile.id}" class="w-4 h-4 accent-orange-500"><label for="edit-assign-${profile.id}" class="flex-1 cursor-pointer text-sm">${displayName}</label>`;
            container.appendChild(div);
        });
        if (p.assignedProfiles) {
            p.assignedProfiles.forEach(id => {
                const cb = document.getElementById('edit-assign-' + id);
                if (cb) cb.checked = true;
            });
        }
    }, 150);
}

function hideEditProjectModal() {
    const modal = document.getElementById('edit-project-modal');
    if (modal) { modal.classList.remove('flex'); modal.classList.add('hidden'); }
    editingIndex = null; // reset
}

function saveEditProject() {
    if (editingIndex === null || !projects[editingIndex]) { alert("Erreur: Aucun projet à sauvegarder"); return; }
    const index = editingIndex;
    const name = document.getElementById('edit-modal-name').value.trim();
    const type = document.getElementById('edit-modal-type').value;
    const maitre = document.getElementById('edit-modal-maitre').value.trim();
    const lieu = document.getElementById('edit-modal-lieu').value.trim();

    projects[index].name = name; projects[index].type = type; projects[index].maitre = maitre; projects[index].lieu = lieu;

    const checked = document.querySelectorAll('#edit-modal-profiles-list input[type="checkbox"]:checked');
    projects[index].assignedProfiles = Array.from(checked).map(cb => cb.value);

    saveProjects();
    if (typeof saveProjectToFirestore === 'function') saveProjectToFirestore(projects[index]);
    hideEditProjectModal(); renderProjectsGrid();

    const toast = document.createElement('div'); toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-6 py-3 rounded-2xl'; toast.innerHTML = `✅ Projet "${name}" mis à jour !`; document.body.appendChild(toast); setTimeout(() => toast.remove(), 2000);
}

// ==================== ADD PROJECT ====================
function showProjectModal() {
    const modal = document.getElementById('project-modal');
    modal.classList.remove('hidden'); modal.classList.add('flex');
    loadProfilesForProjectModal();
}

function loadProfilesForProjectModal() {
    const container = document.getElementById('modal-profiles-list'); if (!container) return;
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    container.innerHTML = '';
    if (profiles.length === 0) { container.innerHTML = '<p class="text-xs text-zinc-500">Aucun profil disponible</p>'; return; }
    profiles.forEach(profile => {
        const displayName = profile.nom || profile.name || 'Utilisateur';
        const div = document.createElement('div');
        div.className = 'flex items-center gap-x-3 p-2 hover:bg-zinc-800 rounded-xl cursor-pointer';
        div.innerHTML = `<input type="checkbox" id="assign-${profile.id}" value="${profile.id}" class="w-4 h-4 accent-orange-500"><label for="assign-${profile.id}" class="flex-1 cursor-pointer text-sm">${displayName}</label>`;
        container.appendChild(div);
    });
}

function hideProjectModal() { document.getElementById('project-modal').classList.remove('flex'); document.getElementById('project-modal').classList.add('hidden'); }

function createProject() {
    const name = document.getElementById('modal-name').value.trim();
    const type = document.getElementById('modal-type').value;
    const maitre = document.getElementById('modal-maitre').value.trim();
    const lieu = document.getElementById('modal-lieu').value.trim();
    const checkboxes = document.querySelectorAll('#modal-profiles-list input[type="checkbox"]:checked');
    const assignedProfiles = Array.from(checkboxes).map(cb => cb.value);

    const projectId = 'proj_' + Date.now();
    const newProject = { id: projectId, name: name, type: type, maitre: maitre, lieu: lieu, phase: "ESQUISSE", assignedProfiles: assignedProfiles.length > 0 ? assignedProfiles : [currentProfile], createdBy: currentProfile, created: new Date().toISOString(), updatedAt: new Date().toISOString() };
    projects.push(newProject);
    saveProjects();
    saveProjectToFirestore(newProject);
    document.getElementById('project-modal').classList.remove('flex'); document.getElementById('project-modal').classList.add('hidden');
    renderPhasesTable(); setTimeout(() => renderProjectsGrid(), 100);

    const toast = document.createElement('div'); toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-6 py-3 rounded-2xl'; toast.innerHTML = `✅ Projet "${name}" créé avec succès !`; document.body.appendChild(toast); setTimeout(() => toast.remove(), 2500);
}
