// ==================== PROJETS ====================
function filterProjects() { projectSearchTerm = document.getElementById('project-search').value.toLowerCase().trim(); renderProjectsGrid(); }

function renderProjectsGrid() {
    const container = document.getElementById('projects-grid'); if (!container) return; container.innerHTML = '';
    let myProjects = projects.filter(p => {
        if (!p.assignedProfiles || p.assignedProfiles.length === 0) return p.createdBy === currentProfile;
        return p.assignedProfiles.includes(currentProfile);
    });
    if (projectSearchTerm) {
        myProjects = myProjects.filter(p => (p.name && p.name.toLowerCase().includes(projectSearchTerm)) || (p.type && p.type.toLowerCase().includes(projectSearchTerm)) || (p.lieu && p.lieu.toLowerCase().includes(projectSearchTerm)) || (p.maitre && p.maitre.toLowerCase().includes(projectSearchTerm)));
    }
    if (myProjects.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-16"><i class="fa-solid fa-folder-open text-6xl text-zinc-700 mb-4"></i><p class="text-xl text-zinc-400">Aucun projet pour le moment</p><button onclick="showProjectModal()" class="mt-4 px-6 py-2 bg-orange-500 text-white rounded-2xl">Créer mon premier projet</button></div>`;
        return;
    }
    myProjects.forEach((project) => {
        const realIndex = projects.findIndex(p => p.id === project.id);
        const card = document.createElement('div');
        card.className = 'group bg-zinc-900 border border-zinc-800 hover:border-orange-500/50 rounded-3xl overflow-hidden cursor-pointer transition-all hover:-translate-y-1 shadow-xl';
        const cover = project.cover || 'https://picsum.photos/id/1015/400/220';
        const phaseColor = { 'ESQUISSE': 'bg-blue-500', 'APS': 'bg-amber-500', 'APD': 'bg-purple-500', 'AUTORISATION': 'bg-emerald-500' }[project.phase] || 'bg-zinc-500';
        card.innerHTML = `<div class="relative h-48"><img src="${cover}" class="w-full h-full object-cover" alt="${project.name}"><div class="absolute top-4 right-4"><span class="${phaseColor} text-white text-xs font-bold px-3 py-1 rounded-full">${project.phase}</span></div><div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center"><div class="text-white text-center"><i class="fa-solid fa-eye text-3xl mb-2"></i><div class="text-sm">Voir le projet</div></div></div></div><div class="p-5"><div class="font-bold text-xl text-white mb-1 truncate">${project.name}</div><div class="text-sm text-zinc-400">${project.type} • ${project.lieu}</div><div class="flex items-center justify-between mt-4 pt-4 border-t border-zinc-800"><div class="flex items-center gap-x-2 text-xs text-zinc-500"><i class="fa-solid fa-file-pdf"></i><span>${project.plans ? project.plans.length : 0} PDF</span></div><div class="flex gap-x-1"><button onclick="event.stopImmediatePropagation(); uploadProjectCover(${realIndex})" class="text-zinc-400 hover:text-orange-400 p-1" title="Changer l'image"><i class="fa-solid fa-image"></i></button><button onclick="event.stopImmediatePropagation(); editProjectDirect(${realIndex});" class="text-emerald-400 hover:text-emerald-500 p-1" title="Modifier le projet"><i class="fa-solid fa-edit"></i></button><button onclick="event.stopImmediatePropagation(); showProjectDetail(${realIndex})" class="text-orange-400 hover:text-orange-500 p-1" title="Ouvrir"><i class="fa-solid fa-arrow-right"></i></button></div></div></div>`;
        card.onclick = () => showProjectDetail(realIndex);
        container.appendChild(card);
    });
}

function renderPhasesTable() { renderProjectsGrid(); }
function updateProjectPhase(index, newPhase) { projects[index].phase = newPhase; projects[index].updatedAt = new Date().toISOString(); saveProjects(); }
