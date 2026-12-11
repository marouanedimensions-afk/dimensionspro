// ==================== SETTINGS ====================
function showSettingsModal() {
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const profile = profiles.find(p => p.id === currentProfile); if (!profile) return;
    document.getElementById('settings-nom').value = profile.nom || profile.name || '';
    document.getElementById('settings-prenom').value = profile.prenom || '';
    document.getElementById('settings-telephone').value = profile.telephone || '';
    document.getElementById('settings-email').value = profile.email || '';
    const initialEl = document.getElementById('settings-avatar-initial');
    const imgEl = document.getElementById('settings-avatar-img');
    const displayName = profile.nom || profile.name || 'A';
    if (profile.avatar) { imgEl.src = profile.avatar; imgEl.classList.remove('hidden'); initialEl.classList.add('hidden'); } else { initialEl.textContent = displayName.charAt(0).toUpperCase(); imgEl.classList.add('hidden'); initialEl.classList.remove('hidden'); }
    const passStatus = document.getElementById('password-status');
    passStatus.innerHTML = profile.passwordHash 
        ? `<span class="text-emerald-400">✓ Défini</span>` 
        : `Non défini • Cliquez pour ajouter`;

    const emailStatus = document.getElementById('email-status');
    if (emailStatus) {
        emailStatus.innerHTML = profile.email 
            ? profile.email 
            : `Non défini • Cliquez pour ajouter`;
    }

    document.getElementById('settings-modal').classList.remove('hidden'); document.getElementById('settings-modal').classList.add('flex');

    // Charger les stats de stockage
    setTimeout(() => loadStorageStats(), 100);
}

function closeSettingsModal() { document.getElementById('settings-modal').classList.remove('flex'); document.getElementById('settings-modal').classList.add('hidden'); }

// ==================== STOCKAGE ====================
async function loadStorageStats() {
    try {
        const allProjects = JSON.parse(localStorage.getItem('dimensionspro_all_projects') || '[]');

        // Filtrer uniquement les projets de l'utilisateur connecté
        const myProjects = allProjects.filter(p => {
            if (!p.assignedProfiles || p.assignedProfiles.length === 0) {
                return p.createdBy === currentProfile;
            }
            return p.assignedProfiles.includes(currentProfile);
        });

        let totalPDFs = 0;
        let totalSizeFromMetadata = 0;
        let firebaseSize = 0; // Taille des PDFs uploadés sur Firebase

        myProjects.forEach(project => {
            if (project.plans && project.plans.length > 0) {
                totalPDFs += project.plans.length;
                project.plans.forEach(plan => {
                    if (plan.size) totalSizeFromMetadata += plan.size;
                    if (plan.cloudUrl && plan.size) firebaseSize += plan.size;
                });
            }
        });

        // Récupérer les vraies données de quota du navigateur (IndexedDB + localStorage + cache)
        let usageBytes = 0;
        let quotaBytes = 0;

        if (navigator.storage && navigator.storage.estimate) {
            try {
                const estimate = await navigator.storage.estimate();
                usageBytes = estimate.usage || 0;
                quotaBytes = estimate.quota || 0;
            } catch (e) {}
        }

        const projectsEl = document.getElementById('storage-projects');
        const pdfsEl = document.getElementById('storage-pdfs');
        const sizeEl = document.getElementById('storage-size');
        const usageText = document.getElementById('storage-usage-text');
        const progressBar = document.getElementById('storage-progress-bar');
        const warning = document.getElementById('storage-warning');

        if (projectsEl) projectsEl.textContent = myProjects.length;
        if (pdfsEl) pdfsEl.textContent = totalPDFs;

        // Affichage taille
        let displaySizeMB = 0;
        if (totalSizeFromMetadata > 0) {
            displaySizeMB = totalSizeFromMetadata / (1024 * 1024);
            if (sizeEl) sizeEl.textContent = displaySizeMB.toFixed(1) + ' Mo';
        } else if (usageBytes > 0) {
            displaySizeMB = usageBytes / (1024 * 1024);
            if (sizeEl) sizeEl.textContent = displaySizeMB.toFixed(1) + ' Mo';
        } else {
            if (sizeEl) sizeEl.textContent = totalPDFs > 0 ? '—' : '0 Mo';
        }

        // === Version la plus réelle possible ===
        // Utilise le vrai quota du navigateur via navigator.storage.estimate()
        if (usageBytes > 0 && quotaBytes > 0) {
            const realPercent = Math.min(Math.round((usageBytes / quotaBytes) * 100), 100);
            const usedMB = (usageBytes / (1024 * 1024)).toFixed(1);
            const quotaMB = (quotaBytes / (1024 * 1024)).toFixed(0);

            if (usageText) {
                usageText.textContent = `${usedMB} Mo / ${quotaMB} Mo (${realPercent}%)`;
            }

            if (progressBar) {
                progressBar.style.width = realPercent + '%';

                if (realPercent > 85) {
                    progressBar.className = 'h-2.5 rounded-full bg-red-500 transition-all';
                } else if (realPercent > 65) {
                    progressBar.className = 'h-2.5 rounded-full bg-orange-500 transition-all';
                } else {
                    progressBar.className = 'h-2.5 rounded-full bg-emerald-500 transition-all';
                }
            }

            if (warning) {
                if (realPercent > 80) {
                    warning.classList.remove('hidden');
                    warning.innerHTML = `<i class="fa-solid fa-exclamation-triangle mr-1"></i> Tu utilises une grande partie du stockage disponible.`;
                } else {
                    warning.classList.add('hidden');
                }
            }
        } else {
            // Fallback si le navigateur ne fournit pas le quota
            if (usageText) usageText.textContent = displaySizeMB > 0 ? `${displaySizeMB.toFixed(1)} Mo utilisés` : 'Taille réelle';
            if (progressBar) {
                progressBar.style.width = '100%';
                progressBar.className = 'h-2.5 rounded-full bg-emerald-500 transition-all';
            }
            if (warning) warning.classList.add('hidden');
        }

        // === Firebase Storage Bar (basée sur les PDFs uploadés) ===
        const firebaseText = document.getElementById('firebase-storage-text');
        const firebaseBar = document.getElementById('firebase-storage-bar');

        const firebaseLimitMB = 5000; // 5 Go
        const firebaseUsedMB = firebaseSize / (1024 * 1024);
        const firebasePercent = Math.min(Math.round((firebaseUsedMB / firebaseLimitMB) * 100), 100);

        if (firebaseText) {
            firebaseText.textContent = `${firebaseUsedMB.toFixed(1)} Mo / 5 Go`;
        }
        if (firebaseBar) {
            firebaseBar.style.width = firebasePercent + '%';
            if (firebasePercent > 80) {
                firebaseBar.className = 'h-3 rounded-full bg-red-500 transition-all';
            } else if (firebasePercent > 50) {
                firebaseBar.className = 'h-3 rounded-full bg-orange-500 transition-all';
            } else {
                firebaseBar.className = 'h-3 rounded-full bg-emerald-500 transition-all';
            }
        }

    } catch (e) {
        console.error("Erreur calcul stockage:", e);
    }
}

async function cleanupStorage() {
    if (!confirm("Nettoyer le stockage ?\n\nCela va supprimer les PDFs orphelins et optimiser l'espace.")) return;

    try {
        // Nettoyer les entrées orphelines dans IndexedDB
        if (pdfDB) {
            const tx = pdfDB.transaction(['pdfs'], 'readwrite');
            const store = tx.objectStore('pdfs');
            const allKeys = await new Promise(resolve => {
                const req = store.getAllKeys();
                req.onsuccess = () => resolve(req.result);
            });

            const projects = JSON.parse(localStorage.getItem('dimensionspro_all_projects') || '[]');
            const validProjectIds = new Set(projects.map(p => p.id));

            let deleted = 0;
            for (const key of allKeys) {
                const projectId = key.split('__')[0];
                if (!validProjectIds.has(projectId)) {
                    await new Promise(resolve => {
                        const delReq = store.delete(key);
                        delReq.onsuccess = () => resolve();
                    });
                    deleted++;
                }
            }

            if (deleted > 0) {
                showToast(`${deleted} PDF(s) orphelin(s) supprimé(s)`);
            }
        }

        // Recharger les stats
        loadStorageStats();
        showToast("Stockage nettoyé avec succès !");

    } catch (e) {
        console.error(e);
        showToast("Erreur lors du nettoyage", "error");
    }
}

// Supprimer TOUS les PDFs
async function deleteAllPDFs() {
    if (!confirm("⚠️ ATTENTION ⚠️\n\nTu es sur le point de supprimer **TOUS** tes PDFs.\nCette action est irréversible.\n\nContinuer ?")) {
        return;
    }
    if (!confirm("Dernière confirmation : Supprimer définitivement tous les PDFs ?")) {
        return;
    }

    try {
        if (!pdfDB) await initPDFDatabase();

        const tx = pdfDB.transaction(['pdfs'], 'readwrite');
        const store = tx.objectStore('pdfs');
        await new Promise((resolve, reject) => {
            const clearReq = store.clear();
            clearReq.onsuccess = () => resolve();
            clearReq.onerror = reject;
        });

        // Vider les références dans les projets
        const projects = JSON.parse(localStorage.getItem('dimensionspro_all_projects') || '[]');
        projects.forEach(p => { if (p.plans) p.plans = []; });
        localStorage.setItem('dimensionspro_all_projects', JSON.stringify(projects));

        loadStorageStats();
        showToast("Tous tes PDFs ont été supprimés.", "error");

        if (currentTab === 1) renderProjectsGrid();

    } catch (e) {
        console.error(e);
        showToast("Erreur lors de la suppression", "error");
    }
}

function previewAvatar(input) {
    if (!input.files || !input.files[0]) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const imgEl = document.getElementById('settings-avatar-img'); const initialEl = document.getElementById('settings-avatar-initial');
        imgEl.src = e.target.result; imgEl.classList.remove('hidden'); initialEl.classList.add('hidden');
        window.tempAvatar = e.target.result;
    };
    reader.readAsDataURL(input.files[0]);
}

function saveSettings() {
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const profileIndex = profiles.findIndex(p => p.id === currentProfile); if (profileIndex === -1) return;
    profiles[profileIndex].nom = document.getElementById('settings-nom').value.trim();
    profiles[profileIndex].prenom = document.getElementById('settings-prenom').value.trim();
    profiles[profileIndex].telephone = document.getElementById('settings-telephone').value.trim();
    profiles[profileIndex].email = document.getElementById('settings-email').value.trim();

    // Met à jour aussi le champ name pour compatibilité
    profiles[profileIndex].name = (profiles[profileIndex].nom || '') + ' ' + (profiles[profileIndex].prenom || '').trim();

    if (window.tempAvatar) { profiles[profileIndex].avatar = window.tempAvatar; window.tempAvatar = null; }
    localStorage.setItem('dimensionspro_profiles', JSON.stringify(profiles));

    const displayName = profiles[profileIndex].nom || profiles[profileIndex].name;
    document.getElementById('profile-name').innerHTML = displayName;
    const avatarContainer = document.getElementById('profile-avatar');
    if (avatarContainer && profiles[profileIndex].avatar) { 
        avatarContainer.innerHTML = `<img src="${profiles[profileIndex].avatar}" class="w-full h-full object-cover rounded-xl">`; 
    } else if (avatarContainer) { 
        avatarContainer.innerHTML = displayName.charAt(0); 
    }
    closeSettingsModal();
    const toast = document.createElement('div'); toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-6 py-3 rounded-2xl'; toast.innerHTML = `✅ Paramètres sauvegardés !`; document.body.appendChild(toast); setTimeout(() => toast.remove(), 2000);
}

function setTheme(theme) {
    if (theme === 'light') {
        // Mode clair désactivé pour le moment
        const toast = document.createElement('div');
        toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-800 text-white px-6 py-3 rounded-2xl text-sm';
        toast.innerHTML = `Le mode clair n'est pas encore disponible.`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2500);
        return;
    }
    // Mode sombre par défaut
    document.body.classList.remove('bg-white', 'text-black');
    document.body.classList.add('bg-zinc-950', 'text-zinc-200');
}

// Ancienne fonction setPassword supprimée et remplacée par une belle modal (voir plus bas)

function deleteCurrentProfile() {
    if (!confirm("Êtes-vous sûr de vouloir supprimer définitivement votre profil ?")) return;
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const filtered = profiles.filter(p => p.id !== currentProfile);
    localStorage.setItem('dimensionspro_profiles', JSON.stringify(filtered));
    localStorage.removeItem('dimensionspro_projects_' + currentProfile);
    closeSettingsModal(); logout();
}
