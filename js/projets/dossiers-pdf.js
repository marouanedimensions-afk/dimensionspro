        // ==================== GESTION DOSSIERS PDF ====================
        function ensureProjectFolders(project) {
            if (!project.pdfFolders) project.pdfFolders = [];
            if (!project.plans) project.plans = [];
            project.plans.forEach(plan => {
                if (!plan.id) plan.id = 'pdf_' + Date.now() + Math.random().toString(36).substr(2, 5);
                if (typeof plan.folderId === 'undefined') plan.folderId = null;
            });
        }

        function createPDFFolder(projectIndex, btnElement) {
            const project = projects[projectIndex];
            ensureProjectFolders(project);
            const folderName = prompt("Nom du nouveau dossier :", "Nouveau dossier");
            if (!folderName || !folderName.trim()) return;
            const newFolder = { id: 'folder_' + Date.now(), name: folderName.trim(), createdAt: new Date().toISOString() };
            project.pdfFolders.push(newFolder);
            project.updatedAt = new Date().toISOString();
            saveProjects();
            if (typeof saveProjectToFirestore === 'function') saveProjectToFirestore(project);
            btnElement.closest('.fixed').remove();
            showProjectDetail(projectIndex);
            showToast(`Dossier "${folderName}" créé !`);
        }

        function renamePDFFolder(projectIndex, folderId, btnElement) {
            const project = projects[projectIndex];
            const folder = project.pdfFolders.find(f => f.id === folderId);
            if (!folder) return;
            const newName = prompt("Nouveau nom du dossier :", folder.name);
            if (!newName || !newName.trim() || newName.trim() === folder.name) return;
            folder.name = newName.trim();
            project.updatedAt = new Date().toISOString();
            saveProjects();
            btnElement.closest('.fixed').remove();
            showProjectDetail(projectIndex);
        }

        function deletePDFFolder(projectIndex, folderId, btnElement) {
            if (!confirm("Supprimer ce dossier ? Les PDFs seront déplacés vers 'Non classés'.")) return;
            const project = projects[projectIndex];
            const folderIndex = project.pdfFolders.findIndex(f => f.id === folderId);
            if (folderIndex === -1) return;
            project.plans.forEach(plan => { if (plan.folderId === folderId) plan.folderId = null; });
            project.pdfFolders.splice(folderIndex, 1);
            project.updatedAt = new Date().toISOString();
            saveProjects();
            btnElement.closest('.fixed').remove();
            showProjectDetail(projectIndex);
            showToast("Dossier supprimé");
        }

        function movePDFToFolder(projectIndex, planId, targetFolderId, btnElement) {
            const project = projects[projectIndex];
            const plan = project.plans.find(p => p.id === planId);
            if (!plan) return;
            plan.folderId = targetFolderId;
            project.updatedAt = new Date().toISOString();
            saveProjects();
            if (btnElement) btnElement.closest('.fixed').remove();
            showProjectDetail(projectIndex);
        }

        function exportFolder(projectIndex, folderId) {
            const project = projects[projectIndex];
            const folder = project.pdfFolders.find(f => f.id === folderId);
            if (!folder) return;
            const folderPDFs = project.plans.filter(p => p.folderId === folderId);
            if (folderPDFs.length === 0) { alert("Dossier vide"); return; }
            if (confirm(`Exporter les ${folderPDFs.length} PDFs du dossier "${folder.name}" ?`)) {
                folderPDFs.forEach((plan, idx) => {
                    setTimeout(() => {
                        const realIdx = project.plans.findIndex(p => p.id === plan.id);
                        if (realIdx !== -1) downloadSinglePDF(projectIndex, realIdx);
                    }, idx * 600);
                });
            }
        }

        function downloadSinglePDF(projectIndex, planIndex) {
            const plan = projects[projectIndex].plans[planIndex];
            const projectId = projects[projectIndex].id;
            if (plan.storedInIndexedDB) downloadBase64PDF(projectId, plan.name, true);
            else if (plan.data) downloadBase64PDF(plan.data, plan.name);
            else alert('PDF non disponible');
        }

        // ==================== MENUS CONTEXTUELS & VUE DOSSIER ====================
        function showFolderContextMenu(element, projectIndex, folderId) {
            document.querySelectorAll('.context-menu').forEach(el => el.remove());
            const project = projects[projectIndex];
            const folder = project.pdfFolders.find(f => f.id === folderId);
            if (!folder) return;
            const rect = element.getBoundingClientRect();
            const menu = document.createElement('div');
            menu.className = 'context-menu fixed bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl py-1 z-[999999] text-sm min-w-[180px]';
            menu.style.top = `${rect.bottom + 4}px`;
            menu.style.left = `${rect.left - 80}px`;
            menu.innerHTML = `
                <div onclick="openFolderView(${projectIndex}, '${folderId}', this); document.querySelectorAll('.context-menu').forEach(el => el.remove());" class="px-4 py-2.5 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-white"><i class="fa-solid fa-folder-open w-4"></i> <span>Ouvrir le dossier</span></div>
                <div onclick="renamePDFFolder(${projectIndex}, '${folderId}', this); document.querySelectorAll('.context-menu').forEach(el => el.remove());" class="px-4 py-2.5 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-white"><i class="fa-solid fa-edit w-4"></i> <span>Renommer</span></div>
                <div onclick="exportFolder(${projectIndex}, '${folderId}'); document.querySelectorAll('.context-menu').forEach(el => el.remove());" class="px-4 py-2.5 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-emerald-400"><i class="fa-solid fa-download w-4"></i> <span>Exporter le dossier</span></div>
                <div class="border-t border-zinc-700 my-1"></div>
                <div onclick="deletePDFFolder(${projectIndex}, '${folderId}', this); document.querySelectorAll('.context-menu').forEach(el => el.remove());" class="px-4 py-2.5 hover:bg-red-900/50 cursor-pointer flex items-center gap-x-3 text-red-400"><i class="fa-solid fa-trash w-4"></i> <span>Supprimer dossier</span></div>
            `;
            document.body.appendChild(menu);
            // Prefer open upward (especially when near bottom of screen)
            setTimeout(() => {
                const mRect = menu.getBoundingClientRect();
                const spaceAbove = rect.top;
                const spaceBelow = window.innerHeight - rect.bottom;

                if (spaceAbove > mRect.height + 20 || spaceBelow < mRect.height + 20) {
                    menu.style.top = `${rect.top - mRect.height - 8}px`;
                }
            }, 0);
            setTimeout(() => {
                document.addEventListener('click', function handler(e) {
                    if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', handler); }
                }, { once: true });
            }, 10);
        }

        function showPDFContextMenu(element, projectIndex, planId, planIndex) {
            document.querySelectorAll('.context-menu').forEach(el => el.remove());
            const project = projects[projectIndex];
            const plan = project.plans.find(p => p.id === planId);
            if (!plan) return;
            const rect = element.getBoundingClientRect();
            const menu = document.createElement('div');
            menu.className = 'context-menu fixed bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl py-1 z-[999999] text-sm min-w-[200px]';
            menu.style.top = `${rect.bottom + 4}px`;
            menu.style.left = `${Math.max(20, rect.left - 100)}px`;
            let moveOptions = '';
            const folders = project.pdfFolders || [];
            if (folders.length > 0) {
                moveOptions = folders.map(f => `<div onclick="movePDFToFolder(${projectIndex}, '${planId}', '${f.id}', this); document.querySelectorAll('.context-menu').forEach(el => el.remove());" class="px-4 py-2 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-xs"><i class="fa-solid fa-folder w-3 text-amber-400"></i> <span>${f.name}</span></div>`).join('');
            }
            menu.innerHTML = `
                <div onclick="downloadSinglePDF(${projectIndex}, ${planIndex}); document.querySelectorAll('.context-menu').forEach(el => el.remove());" class="px-4 py-2.5 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-emerald-400"><i class="fa-solid fa-download w-4"></i> <span>Télécharger</span></div>
                <div onclick="renamePDFInProject(${projectIndex}, '${planId}', this); document.querySelectorAll('.context-menu').forEach(el => el.remove());" class="px-4 py-2.5 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-white"><i class="fa-solid fa-edit w-4"></i> <span>Renommer</span></div>
                ${folders.length > 0 ? `<div class="border-t border-zinc-700 my-1"></div><div class="px-4 py-1 text-[10px] text-zinc-500">Déplacer vers :</div>${moveOptions}<div onclick="movePDFToFolder(${projectIndex}, '${planId}', null, this); document.querySelectorAll('.context-menu').forEach(el => el.remove());" class="px-4 py-2 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-xs text-zinc-400"><i class="fa-solid fa-inbox w-3"></i> <span>Non classés</span></div>` : ''}
                <div class="border-t border-zinc-700 my-1"></div>
                <div onclick="deletePlanFileFromDetail(${projectIndex}, ${planIndex}, this); document.querySelectorAll('.context-menu').forEach(el => el.remove());" class="px-4 py-2.5 hover:bg-red-900/50 cursor-pointer flex items-center gap-x-3 text-red-400"><i class="fa-solid fa-trash w-4"></i> <span>Supprimer</span></div>
            `;
            document.body.appendChild(menu);
            // Prefer open upward (especially when near bottom of screen)
            setTimeout(() => {
                const mRect = menu.getBoundingClientRect();
                const spaceAbove = rect.top;
                const spaceBelow = window.innerHeight - rect.bottom;

                if (spaceAbove > mRect.height + 20 || spaceBelow < mRect.height + 20) {
                    menu.style.top = `${rect.top - mRect.height - 8}px`;
                }
            }, 0);
            setTimeout(() => {
                document.addEventListener('click', function handler(e) {
                    if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', handler); }
                }, { once: true });
            }, 10);
        }

        function openFolderView(projectIndex, folderId, element) {
            document.querySelectorAll('.context-menu').forEach(el => el.remove());
            const project = projects[projectIndex];
            const folder = project.pdfFolders.find(f => f.id === folderId);
            if (!folder) return;
            const folderPDFs = project.plans.filter(p => p.folderId === folderId);
            const folderView = document.createElement('div');
            folderView.className = 'fixed inset-0 bg-black/90 z-[999999] flex items-center justify-center p-4';
            let pdfsHTML = folderPDFs.length === 0 ? `<p class="text-center text-zinc-500 py-8">Dossier vide.</p>` : folderPDFs.map(plan => {
                const planIndex = project.plans.findIndex(p => p.id === plan.id);
                let downloadAction = plan.storedInIndexedDB ? `downloadBase64PDF('${project.id}', '${plan.name}', true)` : (plan.data ? `downloadBase64PDF('${plan.data}', '${plan.name}')` : `alert('PDF non disponible')`);
                return `<div class="flex items-center justify-between bg-zinc-900 rounded-2xl px-4 py-3 mb-2"><div class="flex items-center gap-x-3"><i class="fa-solid fa-file-pdf text-orange-500 text-xl"></i><span class="font-medium">${plan.name}</span></div><div class="flex gap-x-2"><button onclick="${downloadAction}" class="px-4 py-1.5 bg-emerald-600 text-white text-sm rounded-xl flex items-center gap-x-2"><i class="fa-solid fa-download"></i> <span>Télécharger</span></button><button onclick="showPDFContextMenuInFolder(this, ${projectIndex}, '${plan.id}', ${planIndex}, '${folderId}');" class="px-3 py-1.5 bg-zinc-700 text-white text-sm rounded-xl"><i class="fa-solid fa-ellipsis-v"></i></button></div></div>`;
            }).join('');
            folderView.innerHTML = `<div class="bg-zinc-950 border border-zinc-700 rounded-3xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"><div class="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900"><div class="flex items-center gap-x-3"><i class="fa-solid fa-folder text-amber-400 text-3xl"></i><div><div class="font-bold text-xl">${folder.name}</div><div class="text-xs text-zinc-500">${folderPDFs.length} document${folderPDFs.length > 1 ? 's' : ''}</div></div></div><div class="flex items-center gap-x-2">
    <button onclick="exportFolder(${projectIndex}, '${folderId}');" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-sm flex items-center gap-x-2">
        <i class="fa-solid fa-download"></i> <span>Exporter tout</span>
    </button>
    <button onclick="importPDFToFolder(${projectIndex}, '${folderId}', this);" class="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl text-sm flex items-center gap-x-2">
        <i class="fa-solid fa-upload"></i> <span>Importer PDF</span>
    </button>
    <button onclick="this.closest('.fixed').remove()" class="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white rounded-2xl text-sm">Fermer</button>
</div></div><div class="p-6 overflow-auto flex-1">${pdfsHTML}</div><div class="px-6 py-3 border-t border-zinc-800 bg-zinc-900 text-xs text-zinc-500 flex items-center justify-between"><div>Cliquez sur les ... pour plus d'options</div><button onclick="moveAllFromFolderToUnfiled(${projectIndex}, '${folderId}', this)" class="text-red-400 hover:text-red-500 text-xs">Vider → Non classés</button></div></div>`;
            document.body.appendChild(folderView);
        }

        // Importer un PDF directement dans un dossier
        function importPDFToFolder(projectIndex, folderId, btn) {
            addPDFToProject(projectIndex, btn, folderId);
        }

        function showPDFContextMenuInFolder(element, projectIndex, planId, planIndex, folderId) {
            document.querySelectorAll('.context-menu').forEach(el => el.remove());
            const project = projects[projectIndex];
            const plan = project.plans.find(p => p.id === planId);
            if (!plan) return;
            const rect = element.getBoundingClientRect();
            const menu = document.createElement('div');
            menu.className = 'context-menu fixed bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl py-1 z-[999999] text-sm min-w-[180px]';
            menu.style.top = `${rect.bottom + 4}px`;
            menu.style.left = `${rect.left - 60}px`;
            menu.innerHTML = `
                <div onclick="renamePDFInProject(${projectIndex}, '${planId}', this); document.querySelectorAll('.context-menu').forEach(el => el.remove()); this.closest('.fixed').remove();" class="px-4 py-2.5 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3"><i class="fa-solid fa-edit w-4"></i> <span>Renommer</span></div>
                <div onclick="movePDFToFolder(${projectIndex}, '${planId}', null, this); document.querySelectorAll('.context-menu').forEach(el => el.remove()); this.closest('.fixed').remove();" class="px-4 py-2.5 hover:bg-zinc-800 cursor-pointer flex items-center gap-x-3 text-xs"><i class="fa-solid fa-inbox w-4"></i> <span>Déplacer vers Non classés</span></div>
                <div class="border-t border-zinc-700 my-1"></div>
                <div onclick="deletePlanFileFromDetail(${projectIndex}, ${planIndex}, this); document.querySelectorAll('.context-menu').forEach(el => el.remove()); this.closest('.fixed').remove();" class="px-4 py-2.5 hover:bg-red-900/50 cursor-pointer flex items-center gap-x-3 text-red-400"><i class="fa-solid fa-trash w-4"></i> <span>Supprimer</span></div>
            `;
            document.body.appendChild(menu);
            // Prefer open upward (especially when near bottom of screen)
            setTimeout(() => {
                const mRect = menu.getBoundingClientRect();
                const spaceAbove = rect.top;
                const spaceBelow = window.innerHeight - rect.bottom;

                if (spaceAbove > mRect.height + 20 || spaceBelow < mRect.height + 20) {
                    menu.style.top = `${rect.top - mRect.height - 8}px`;
                }
            }, 0);
            setTimeout(() => {
                document.addEventListener('click', function handler(e) {
                    if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', handler); }
                }, { once: true });
            }, 10);
        }

        function moveAllFromFolderToUnfiled(projectIndex, folderId, btn) {
            if (!confirm("Déplacer tous les PDFs vers 'Non classés' ?")) return;
            const project = projects[projectIndex];
            project.plans.forEach(plan => { if (plan.folderId === folderId) plan.folderId = null; });
            project.updatedAt = new Date().toISOString();
            saveProjects();
            btn.closest('.fixed').remove();
            showProjectDetail(projectIndex);
        }

        function renamePDFInProject(projectIndex, planId, btnElement) {
            const project = projects[projectIndex];
            const plan = project.plans.find(p => p.id === planId);
            if (!plan) return;
            const newName = prompt("Nouveau nom du PDF :", plan.name);
            if (!newName || !newName.trim() || newName.trim() === plan.name) return;
            plan.name = newName.trim();
            project.updatedAt = new Date().toISOString();
            saveProjects();
            if (btnElement) btnElement.closest('.fixed').remove();
            showProjectDetail(projectIndex);
        }

        async function deletePlanFileFromDetail(projectIndex, fileIndex, btn) {
            if (!confirm("Supprimer ce PDF ?")) return;
            const plan = projects[projectIndex].plans[fileIndex];
            const projectId = projects[projectIndex].id;

            // Supprimer de IndexedDB si stocké là
            if (plan.storedInIndexedDB) {
                await deletePDFFromIndexedDB(projectId, plan.name);
            }

            projects[projectIndex].plans.splice(fileIndex, 1);
            projects[projectIndex].updatedAt = new Date().toISOString();
            saveProjects();
            btn.closest('.fixed').remove();
            showProjectDetail(projectIndex);
        }

        function changeProjectPhaseQuick(index, btn) {
            const phases = ['ESQUISSE', 'APS', 'APD', 'AUTORISATION'];
            const current = projects[index].phase; const nextIndex = (phases.indexOf(current) + 1) % phases.length;
            projects[index].phase = phases[nextIndex]; saveProjects(); btn.closest('.fixed').remove(); renderProjectsGrid(); showProjectDetail(index);
        }

        function deleteProjectById(projectId) {
            if (!confirm("Supprimer ce projet ?")) return;

            const projectToDelete = projects.find(p => p.id === projectId);
            const projectName = projectToDelete ? projectToDelete.name : null;

            projects = projects.filter(p => p.id !== projectId);

            let allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');

            // Nettoyer les entrées de planification liées à ce projet
            if (projectName) {
                allPlanning = allPlanning.filter(p => p.projectName !== projectName);
            } else {
                allPlanning = allPlanning.filter(p => p.id !== projectId);
            }

            localStorage.setItem('dimensionspro_all_planning', JSON.stringify(allPlanning));
            saveProjects();
            deleteProjectFromFirestore(projectId);
            renderPhasesTable();
            if (typeof currentTab !== 'undefined' && currentTab === 2) renderPlanning();
        }
