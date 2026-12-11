// ==================== PROJECT DETAIL ====================
function showProjectDetail(index) {
    const latest = JSON.parse(localStorage.getItem('dimensionspro_all_projects') || '[]');
    const latestProject = latest.find(p => p.id === projects[index].id);
    if (latestProject) projects[index] = latestProject;
    const project = projects[index]; if (!project) return;

    const detailScreen = document.createElement('div');
    detailScreen.id = 'project-detail-screen';
    detailScreen.className = 'fixed inset-0 bg-zinc-950 z-[99999] overflow-auto';
    const cover = project.cover || 'https://picsum.photos/id/1015/800/300';
    const phaseColor = { 'ESQUISSE': 'text-blue-400', 'APS': 'text-amber-400', 'APD': 'text-purple-400', 'AUTORISATION': 'text-emerald-400' }[project.phase] || 'text-zinc-400';

    ensureProjectFolders(project);
    let filesHTML = '';
    const folders = project.pdfFolders || [];
    const unfiledPDFs = project.plans.filter(p => !p.folderId);
    if (folders.length === 0 && unfiledPDFs.length === 0) {
        filesHTML = `<p class="text-zinc-500 italic py-4 text-center">Aucun PDF pour ce projet.<br>Utilisez "Dossier" ou "Ajouter".</p>`;
    } else {
        if (folders.length > 0) {
            filesHTML += `<div class="mb-4"><div class="text-xs uppercase tracking-widest text-zinc-500 mb-2 px-1">DOSSIERS</div>`;
            folders.forEach(folder => {
                const count = project.plans.filter(p => p.folderId === folder.id).length;
                filesHTML += `
                    <div class="group flex items-center justify-between bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-2xl px-4 py-3 mb-2 transition-all">
                        <div class="flex items-center gap-x-3 flex-1 cursor-pointer" onclick="openFolderView(${index}, '${folder.id}', this)">
                            <i class="fa-solid fa-folder text-amber-400 text-2xl"></i>
                            <div>
                                <div class="font-semibold text-white">${folder.name}</div>
                                <div class="text-[10px] text-zinc-500">${count} PDF${count > 1 ? 's' : ''}</div>
                            </div>
                        </div>
                        <div class="flex items-center gap-x-1 opacity-70 group-hover:opacity-100">
                            <button onclick="event.stopImmediatePropagation(); exportFolder(${index}, '${folder.id}');" class="px-3 py-1.5 text-emerald-400 hover:text-emerald-300 text-xs"><i class="fa-solid fa-download"></i></button>
                            <button onclick="event.stopImmediatePropagation(); showFolderContextMenu(this, ${index}, '${folder.id}');" class="px-2 py-1.5 text-zinc-400 hover:text-white"><i class="fa-solid fa-ellipsis-v"></i></button>
                        </div>
                    </div>`;
            });
            filesHTML += `</div>`;
        }
        if (unfiledPDFs.length > 0) {
            filesHTML += `<div class="mb-2"><div class="text-xs uppercase tracking-widest text-zinc-500 mb-2 px-1">PDFs NON CLASSÉS (${unfiledPDFs.length})</div>`;
            unfiledPDFs.forEach(plan => {
                const planIndex = project.plans.findIndex(p => p.id === plan.id);
                let downloadAction = plan.storedInIndexedDB ? `downloadBase64PDF('${project.id}', '${plan.name}', true)` : (plan.data ? `downloadBase64PDF('${plan.data}', '${plan.name}')` : `alert('PDF non disponible')`);
                filesHTML += `
                    <div class="group flex items-center justify-between bg-zinc-900 hover:bg-zinc-800 rounded-2xl px-4 py-3 mb-1.5 border border-zinc-800">
                        <div class="flex items-center gap-x-3 flex-1">
                            <i class="fa-solid fa-file-pdf text-orange-500 text-xl"></i>
                            <span class="font-medium text-sm truncate">${plan.name}</span>
                        </div>
                        <div class="flex items-center gap-x-1 opacity-60 group-hover:opacity-100">
                            <button onclick="${downloadAction}" class="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl flex items-center gap-x-1"><i class="fa-solid fa-download text-xs"></i> <span class="hidden md:inline">Télécharger</span></button>
                            <button onclick="event.stopImmediatePropagation(); showPDFContextMenu(this, ${index}, '${plan.id}', ${planIndex});" class="px-2.5 py-1.5 text-zinc-400 hover:text-white"><i class="fa-solid fa-ellipsis-v"></i></button>
                        </div>
                    </div>`;
            });
            filesHTML += `</div>`;
        }
    }

    const phases = ['ESQUISSE', 'APS', 'APD', 'AUTORISATION'];
    const currentPhaseIndex = phases.indexOf(project.phase);
    let phaseStepperHTML = `<div class="flex items-center justify-between mb-6 px-2">`;
    phases.forEach((ph, i) => {
        const isActive = i === currentPhaseIndex;
        const isDone = i < currentPhaseIndex;
        const color = isActive ? 'bg-orange-500 text-white' : isDone ? 'bg-emerald-500 text-white' : 'bg-zinc-700 text-zinc-400';
        phaseStepperHTML += `
            <div onclick="changeProjectPhaseFromDetail(${index}, '${ph}', this)" class="flex flex-col items-center cursor-pointer group">
                <div class="w-9 h-9 rounded-full ${color} flex items-center justify-center text-sm font-bold transition-all group-hover:scale-110">${i+1}</div>
                <div class="text-[10px] mt-1.5 font-medium ${isActive ? 'text-orange-400' : isDone ? 'text-emerald-400' : 'text-zinc-500'}">${ph}</div>
            </div>
            ${i < 3 ? `<div class="flex-1 h-0.5 mx-1 ${isDone ? 'bg-emerald-500' : 'bg-zinc-700'}"></div>` : ''}
        `;
    });
    phaseStepperHTML += `</div>`;

    detailScreen.innerHTML = `
        <div class="sticky top-0 z-50 bg-zinc-950/95 backdrop-blur-lg border-b border-zinc-800 px-8 py-4 flex items-center justify-between">
            <div class="flex items-center gap-x-4">
                <button onclick="closeProjectDetail()" class="flex items-center gap-x-2 text-orange-400 hover:text-orange-500 font-semibold text-sm">
                    <i class="fa-solid fa-arrow-left text-lg"></i> 
                    <span>Retour aux Projets</span>
                </button>
                <div class="w-px h-6 bg-zinc-700 mx-2"></div>
                <div>
                    <div class="font-bold text-xl">${project.name}</div>
                    <div class="text-xs text-zinc-500">${project.type} • ${project.lieu}</div>
                </div>
            </div>
            <div class="flex items-center gap-x-3">
                <button onclick="uploadProjectCover(${index}); event.stopImmediatePropagation();" class="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-2xl text-sm flex items-center gap-x-2">
                    <i class="fa-solid fa-image"></i> <span>Changer photo</span>
                </button>
                <button onclick="editProjectDirect(${index}); closeProjectDetail();" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-2xl text-sm flex items-center gap-x-2">
                    <i class="fa-solid fa-edit"></i> <span>Modifier</span>
                </button>
                <button onclick="deleteProjectById('${project.id}'); closeProjectDetail();" class="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-2xl text-sm flex items-center gap-x-2">
                    <i class="fa-solid fa-trash"></i> <span>Supprimer</span>
                </button>
            </div>
        </div>

        <div class="relative h-[420px]">
            <img src="${cover}" class="w-full h-full object-cover" alt="">
            <div class="absolute inset-0 bg-gradient-to-b from-black/40 via-black/70 to-zinc-950"></div>
            <div class="absolute bottom-0 left-0 right-0 p-10">
                <div class="flex items-end justify-between">
                    <div>
                        <div class="flex items-center gap-x-3 mb-3">
                            <span class="${phaseColor} text-sm font-bold px-5 py-1.5 rounded-full border border-current">${project.phase}</span>
                        </div>
                        <h1 class="text-white text-6xl font-bold tracking-tighter">${project.name}</h1>
                        <p class="text-2xl text-zinc-300 mt-2">${project.type} • ${project.lieu}</p>
                    </div>
                    <div class="text-right">
                        <div class="text-xs text-zinc-500">Maître d'ouvrage</div>
                        <div class="text-xl font-semibold text-white">${project.maitre}</div>
                    </div>
                </div>
            </div>
        </div>

        <div class="max-w-7xl mx-auto px-8 py-10">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div class="lg:col-span-5">
                    <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                        <h3 class="font-semibold text-xl mb-6 flex items-center gap-x-3">
                            <i class="fa-solid fa-road text-orange-500"></i> 
                            <span>Phases du Projet</span>
                        </h3>
                        ${phaseStepperHTML}

                        <div class="mt-8 pt-6 border-t border-zinc-800">
                            <div class="text-xs text-zinc-500 mb-3">INFORMATIONS CLÉS</div>
                            <div class="space-y-5 text-sm">
                                <div class="flex justify-between"><span class="text-zinc-400">Date de création</span><span class="font-medium">${new Date(project.created || Date.now()).toLocaleDateString('fr-FR')}</span></div>
                                <div class="flex justify-between"><span class="text-zinc-400">Profils assignés</span><span class="font-medium">${project.assignedProfiles ? project.assignedProfiles.length : 0}</span></div>
                                <div class="flex justify-between"><span class="text-zinc-400">PDFs</span><span class="font-medium">${project.plans ? project.plans.length : 0}</span></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="lg:col-span-7">
                    <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                        <div class="flex items-center justify-between mb-6">
                            <h3 class="font-semibold text-xl flex items-center gap-x-3">
                                <i class="fa-solid fa-file-pdf text-orange-500"></i> 
                                <span>Documents PDF</span>
                                <span class="text-sm font-normal text-zinc-500">(${project.plans ? project.plans.length : 0})</span>
                            </h3>
                            <div class="flex items-center gap-x-3">
                                <div class="relative">
                                    <button onclick="toggleActionsMenu(${index}, this)" 
                                            class="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl text-sm flex items-center gap-x-2 font-semibold transition-all active:scale-[0.985]">
                                        <span>Actions</span>
                                        <i class="fa-solid fa-chevron-down text-xs ml-0.5"></i>
                                    </button>
                                    <div id="actions-menu-${index}" class="hidden absolute right-0 mt-2 w-52 bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl py-1 z-[9999]">
                                        <div onclick="createPDFFolder(${index}, this); hideActionsMenu(${index});" class="px-4 py-3 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-sm rounded-t-2xl">
                                            <i class="fa-solid fa-folder text-amber-400 w-5"></i> 
                                            <span>Créer un dossier</span>
                                        </div>
                                        <div onclick="addPDFToProject(${index}, this); hideActionsMenu(${index});" class="px-4 py-3 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-sm">
                                            <i class="fa-solid fa-plus text-orange-400 w-5"></i> 
                                            <span>Ajouter un PDF</span>
                                        </div>
                                        <div onclick="importPDFToProject(${index}, this); hideActionsMenu(${index});" class="px-4 py-3 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-sm rounded-b-2xl">
                                            <i class="fa-solid fa-upload text-zinc-400 w-5"></i> 
                                            <span>Importer des PDFs</span>
                                        </div>
                                    </div>
                                </div>
                                <button onclick="exportProjectPDF(${index})" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-sm flex items-center gap-x-2 font-medium transition-all">
                                    <i class="fa-solid fa-download"></i> <span>Exporter tout</span>
                                </button>
                            </div>
                        </div>

                        <div class="max-h-[520px] overflow-auto pr-2 space-y-2 scrollbar-thin scrollbar-thumb-zinc-700">
                            ${filesHTML}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(detailScreen);
}

function closeProjectDetail() {
    const screen = document.getElementById('project-detail-screen');
    if (screen) screen.remove();
    if (typeof renderProjectsGrid === 'function') renderProjectsGrid();
}

// ==================== ACTIONS DROPDOWN (FINAL VERIFIED) ====================
function toggleActionsMenu(projectIndex, btnElement) {
    const menu = document.getElementById(`actions-menu-${projectIndex}`);
    if (!menu) return;

    document.querySelectorAll('[id^="actions-menu-"]').forEach(m => {
        if (m.id !== `actions-menu-${projectIndex}`) m.classList.add('hidden');
    });

    menu.classList.toggle('hidden');

    setTimeout(() => {
        const closeHandler = (e) => {
            if (!btnElement.contains(e.target) && !menu.contains(e.target)) {
                menu.classList.add('hidden');
                document.removeEventListener('click', closeHandler);
            }
        };
        document.addEventListener('click', closeHandler, { once: true });
    }, 50);
}

function hideActionsMenu(projectIndex) {
    const menu = document.getElementById(`actions-menu-${projectIndex}`);
    if (menu) menu.classList.add('hidden');
}

function changeProjectPhaseFromDetail(index, newPhase, element) {
    projects[index].phase = newPhase;
    projects[index].updatedAt = new Date().toISOString();
    saveProjects();
    const screen = document.getElementById('project-detail-screen');
    if (screen) screen.remove();
    setTimeout(() => showProjectDetail(index), 80);
}

// Compression d'image pour éviter de remplir localStorage
function compressImage(file, maxWidth = 1200, quality = 0.75) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Retourne en base64 compressé
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

async function uploadProjectCover(index) {
    const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*';
    input.onchange = async function() {
        const file = this.files[0]; if (!file) return;

        try {
            // Compression de l'image avant sauvegarde
            const compressedBase64 = await compressImage(file, 1200, 0.75);

            projects[index].cover = compressedBase64;
            projects[index].updatedAt = new Date().toISOString();
            saveProjects();

            if (typeof saveProjectToFirestore === 'function') saveProjectToFirestore(projects[index]);
            renderProjectsGrid();

            // Recharger la modale si elle est ouverte
            const openModals = document.querySelectorAll('.fixed.inset-0');
            openModals.forEach(modal => { 
                if (modal.innerHTML.includes(projects[index].name) && modal.innerHTML.includes('INFORMATIONS')) { 
                    modal.remove(); 
                    setTimeout(() => showProjectDetail(index), 50); 
                } 
            });

            const toast = document.createElement('div'); 
            toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-6 py-3 rounded-2xl text-sm z-[100000]'; 
            toast.innerHTML = `✅ Photo de couverture mise à jour !`; 
            document.body.appendChild(toast); 
            setTimeout(() => toast.remove(), 2000);

        } catch (err) {
            alert("Erreur lors du traitement de l'image.");
            console.error(err);
        }
    };
    input.click();
}

async function addPDFToProject(index, btn, folderId = null) {
    const input = document.createElement('input'); input.type = 'file'; input.accept = '.pdf';
    input.onchange = async function() {
        const file = this.files[0]; if (!file) return;
        if (file.size > 15 * 1024 * 1024) {
            if (!confirm("Ce PDF fait plus de 15 Mo. Il risque d'être lent. Continuer ?")) return;
        }
        const reader = new FileReader();
        reader.onload = async function(e) {
            const base64 = e.target.result;
            const projectId = projects[index].id;

            if (!projects[index].plans) projects[index].plans = [];

            // Ajouter les métadonnées
            const planMeta = { 
                id: 'pdf_' + Date.now() + Math.random().toString(36).substr(2, 5),
                folderId: folderId,
                name: file.name, 
                type: file.type,
                size: file.size,
                storedInIndexedDB: true,
                cloudUrl: null
            };
            projects[index].plans.push(planMeta);

            // 1. Sauvegarder localement dans IndexedDB
            try {
                await savePDFToIndexedDB(projectId, file.name, base64, file.name);
            } catch (err) {
                console.error("Erreur IndexedDB:", err);
            }

            // 2. Upload vers Firebase Storage (pour accès multi-appareils)
            if (isFirebaseReady && storage) {
                try {
                    const storageRef = storage.ref(`pdfs/${projectId}/${file.name}`);
                    const uploadTask = storageRef.putString(base64, 'data_url');

                    uploadTask.on('state_changed', 
                        (snapshot) => {
                            // Optionnel : on pourrait afficher une progression
                        },
                        (error) => {
                            console.error("Erreur upload Firebase Storage:", error);
                        },
                        async () => {
                            const downloadURL = await uploadTask.snapshot.ref.getDownloadURL();

                            // Mettre à jour les métadonnées avec l'URL cloud
                            const planIndex = projects[index].plans.findIndex(p => p.name === file.name);
                            if (planIndex !== -1) {
                                projects[index].plans[planIndex].cloudUrl = downloadURL;
                                projects[index].updatedAt = new Date().toISOString();
                                saveProjects();
                                if (typeof saveProjectToFirestore === 'function') {
                                    saveProjectToFirestore(projects[index]);
                                }
                            }
                        }
                    );
                } catch (uploadErr) {
                    console.warn("Upload vers le cloud échoué (PDF stocké localement seulement):", uploadErr);
                }
            }

            projects[index].updatedAt = new Date().toISOString();
            saveProjects();
            if (typeof saveProjectToFirestore === 'function') saveProjectToFirestore(projects[index]);

            btn.closest('.fixed').remove(); 
            if (folderId) {
                // Import depuis un dossier : rafraîchir la fiche projet puis rouvrir le dossier
                const ancienneFiche = document.getElementById('project-detail-screen');
                if (ancienneFiche) ancienneFiche.remove();
                showProjectDetail(index);
                openFolderView(index, folderId);
            } else {
                showProjectDetail(index);
            }
        };
        reader.readAsDataURL(file);
    };
    input.click();
}
function importPDFToProject(index, btn) { addPDFToProject(index, btn); }
