// ==================== HOME & PROFILES ====================
function showHomeScreen() {
    document.getElementById('home-screen').classList.remove('hidden');
    document.getElementById('main-app').classList.add('hidden');

    // S'assurer qu'aucun onglet n'est visible sur l'écran d'accueil
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));

    loadProfilesList();
}

function loadProfilesList() {
    const container = document.getElementById('profiles-list');
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const countEl = document.getElementById('profile-count');
    if (countEl) countEl.innerHTML = `${profiles.length} profil${profiles.length > 1 ? 's' : ''}`;

    if (profiles.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-12 border border-dashed border-zinc-700 rounded-3xl"><i class="fa-solid fa-user-circle text-6xl text-zinc-700 mb-4"></i><p class="text-zinc-400">Aucun profil pour le moment</p><p class="text-xs text-zinc-500 mt-1">Cliquez sur "Créer un nouveau profil" pour commencer</p></div>`;
        return;
    }
    container.innerHTML = '';
    profiles.forEach(profile => {
        const displayName = profile.nom || profile.name || 'Utilisateur';
        const card = document.createElement('div');
        card.className = 'group bg-zinc-900 border border-zinc-700 hover:border-orange-500/50 rounded-3xl p-5 cursor-pointer transition-all hover:-translate-y-0.5';
        card.innerHTML = `
            <div class="flex items-start justify-between">
                <div class="flex items-center gap-x-4">
                    <div class="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-inner flex-shrink-0">${displayName.charAt(0).toUpperCase()}</div>
                    <div class="min-w-0"><div class="font-semibold text-lg text-white group-hover:text-orange-400 transition-colors">${displayName}</div><div class="text-xs text-zinc-500 truncate">${profile.company || 'Architecte / Ingénieur'}</div></div>
                </div>
                <button onclick="deleteProfile('${profile.id}', event)" class="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 p-1 transition-all"><i class="fa-solid fa-trash text-sm"></i></button>
            </div>
            <div class="mt-6 flex items-center justify-between">
                <div class="text-[10px] text-zinc-500 font-mono">${new Date(profile.created || Date.now()).toLocaleDateString('fr-FR')}</div>
                <button onclick="selectProfile('${profile.id}'); event.stopImmediatePropagation();" class="px-5 py-1.5 text-xs font-semibold bg-white text-black hover:bg-orange-500 hover:text-white rounded-2xl transition-all flex items-center gap-x-1.5 active:scale-[0.985]"><span>OUVRIR</span> <i class="fa-solid fa-arrow-right text-xs"></i></button>
            </div>`;
        card.onclick = () => selectProfile(profile.id);
        container.appendChild(card);
    });
}

function showCreateProfileModal() { document.getElementById('create-profile-modal').classList.remove('hidden'); document.getElementById('create-profile-modal').classList.add('flex'); }
function hideCreateProfileModal() { document.getElementById('create-profile-modal').classList.remove('flex'); document.getElementById('create-profile-modal').classList.add('hidden'); }

function hidePasswordPrompt() { 
    document.getElementById('password-prompt-modal').classList.remove('flex'); 
    document.getElementById('password-prompt-modal').classList.add('hidden'); 
    window.pendingProfile = null; 
}

// ==================== MOT DE PASSE OUBLIÉ ====================
function forgotPassword() {
    const profile = window.pendingProfile;
    if (!profile) return;

    hidePasswordPrompt();

    const email = prompt("Veuillez entrer votre adresse email pour récupérer votre mot de passe :");
    if (!email) return;

    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const foundProfile = profiles.find(p => 
        p.email && p.email.toLowerCase() === email.toLowerCase()
    );

    if (foundProfile && foundProfile.passwordHash) {
        showToast("Un email de réinitialisation a été envoyé (simulation). Contactez l'administrateur si besoin.", "success");
    } else if (foundProfile && !foundProfile.passwordHash) {
        showToast("Ce profil n'a pas de mot de passe défini.", "error");
    } else {
        showToast("Aucun profil trouvé avec cet email.", "error");
    }
}

async function submitPassword() {
    const enteredPassword = document.getElementById('password-input').value;
    const profile = window.pendingProfile;
    if (!profile) return;

    const enteredHash = await hashPassword(enteredPassword);
    if (enteredHash === profile.passwordHash) {
        hidePasswordPrompt();
        document.getElementById('home-screen').classList.add('hidden');
        document.getElementById('main-app').classList.remove('hidden');
        const displayName = profile.nom || profile.name || 'Utilisateur';
        document.getElementById('profile-name').innerHTML = displayName;
        document.getElementById('profile-avatar').innerHTML = displayName.charAt(0);
        let savedProjects = localStorage.getItem('dimensionspro_all_projects');
        projects = savedProjects ? JSON.parse(savedProjects) : [];
        updateHonoraires(); initEstimation(); calculateSurfaces(); renderPhasesTable(); switchTab(1);
        // Vérifier les rappels échus au chargement du profil
        setTimeout(() => checkDueReminders(), 800);
    } else {
        showToast("Mot de passe incorrect", "error");
        document.getElementById('password-input').value = '';
        document.getElementById('password-input').focus();
    }
}

async function deleteProfile(profileId, event) {
    event.stopImmediatePropagation();
    if (!confirm("Supprimer ce profil définitivement ?")) return;
    let profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    profiles = profiles.filter(p => p.id !== profileId);
    localStorage.setItem('dimensionspro_profiles', JSON.stringify(profiles));
    await deleteProfileFromFirestore(profileId);
    loadProfilesList();
    const toast = document.createElement('div'); toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-2xl'; toast.innerHTML = `🗑️ Profil supprimé`; document.body.appendChild(toast); setTimeout(() => toast.remove(), 2000);
}

function showProfileActionsMenu() {
    const existing = document.getElementById('profile-actions-menu'); if (existing) existing.remove();
    const menu = document.createElement('div');
    menu.id = 'profile-actions-menu';
    menu.className = 'fixed bottom-20 left-1/2 -translate-x-1/2 bg-zinc-900 border border-zinc-700 rounded-2xl shadow-xl py-2 w-64 z-[99999]';
    menu.innerHTML = `<div class="px-4 py-2 text-xs text-zinc-400 border-b border-zinc-700">Actions sur les profils</div><button onclick="deleteAllProfiles(); document.getElementById('profile-actions-menu').remove();" class="w-full px-4 py-3 flex items-center gap-x-3 hover:bg-red-950 text-red-400 text-sm"><i class="fa-solid fa-trash w-4"></i><span>Supprimer tous les profils</span></button><button onclick="document.getElementById('profile-actions-menu').remove()" class="w-full px-4 py-3 flex items-center gap-x-3 hover:bg-zinc-800 text-zinc-400 text-sm"><i class="fa-solid fa-times w-4"></i><span>Annuler</span></button>`;
    document.body.appendChild(menu);
    setTimeout(() => { document.addEventListener('click', function handler(e) { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', handler); } }, { once: true }); }, 100);
}

async function deleteAllProfiles() {
    if (!confirm("⚠️ Supprimer TOUS les profils définitivement ?\nCette action est irréversible.")) return;
    let profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    if (profiles.length === 0) { alert("Aucun profil à supprimer."); return; }
    for (const profile of profiles) { await deleteProfileFromFirestore(profile.id); }
    localStorage.setItem('dimensionspro_profiles', '[]');
    loadProfilesList();
    const toast = document.createElement('div'); toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-2xl'; toast.innerHTML = `🗑️ Tous les profils ont été supprimés`; document.body.appendChild(toast); setTimeout(() => toast.remove(), 2500);
}

async function createProfile() {
    const fullName = document.getElementById('profile-name-input').value.trim();
    if (!fullName) { alert("Veuillez entrer un nom"); return; }

    const email = document.getElementById('profile-email-input').value.trim();
    const password = document.getElementById('profile-password-input').value.trim();

    // On sépare nom et prénom (simple)
    const nameParts = fullName.split(' ');
    const nom = nameParts[0];
    const prenom = nameParts.slice(1).join(' ');

    const profile = { 
        id: 'profile_' + Date.now(), 
        nom: nom, 
        prenom: prenom, 
        name: fullName,
        email: email || null,
        passwordHash: password ? await hashPassword(password) : null,
        created: new Date().toISOString() 
    };

    let profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    profiles.push(profile);
    localStorage.setItem('dimensionspro_profiles', JSON.stringify(profiles));
    saveProfileToFirestore(profile);
    hideCreateProfileModal();
    loadProfilesList();
    selectProfile(profile.id);
}

function selectProfile(profileId) {
    currentProfile = profileId;
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const profile = profiles.find(p => p.id === profileId);
    if (!profile) return;

    if (profile.passwordHash) {
        window.pendingProfile = profile;
        const displayName = profile.nom || profile.name || 'Utilisateur';
        document.getElementById('password-profile-name').innerHTML = `Profil : <strong>${displayName}</strong>`;
        document.getElementById('password-input').value = '';
        document.getElementById('password-prompt-modal').classList.remove('hidden');
        document.getElementById('password-prompt-modal').classList.add('flex');
        setTimeout(() => { document.getElementById('password-input').focus(); }, 100);
        return;
    }

    document.getElementById('home-screen').classList.add('hidden');
    const mainApp = document.getElementById('main-app');
    mainApp.classList.remove('hidden');
    mainApp.style.opacity = '0'; mainApp.style.transform = 'scale(0.98)';
    setTimeout(() => { mainApp.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'; mainApp.style.opacity = '1'; mainApp.style.transform = 'scale(1)'; }, 50);

    const displayName = profile.nom || profile.name || 'Utilisateur';
    document.getElementById('profile-name').innerHTML = displayName;
    document.getElementById('profile-avatar').innerHTML = displayName.charAt(0);

    let savedProjects = localStorage.getItem('dimensionspro_all_projects');
    const oldProfileProjects = localStorage.getItem('dimensionspro_projects_' + profileId);
    if (oldProfileProjects && !savedProjects) {
        projects = JSON.parse(oldProfileProjects);
        localStorage.setItem('dimensionspro_all_projects', JSON.stringify(projects));
        localStorage.removeItem('dimensionspro_projects_' + profileId);
    } else {
        projects = savedProjects ? JSON.parse(savedProjects) : [];
    }

    updateHonoraires(); initEstimation(); calculateSurfaces(); renderPhasesTable(); switchTab(1);
    updateNotificationBadge();
}

function logout() {
    currentProfile = null; projects = [];
    document.getElementById('main-app').classList.add('hidden');
    document.getElementById('home-screen').classList.remove('hidden');
    loadProfilesList();
}

// Sauvegarde sécurisée avec gestion du quota
function safeLocalStorageSet(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (e) {
        if (e.name === 'QuotaExceededError' || e.code === 22) {
            return false;
        }
        throw e;
    }
}

function saveProjects() {
    const data = JSON.stringify(projects);

    if (safeLocalStorageSet('dimensionspro_all_projects', data)) {
        return; // Succès
    }

    // Quota dépassé → on supprime les PDFs
    console.warn("Quota localStorage dépassé → Suppression des PDFs pour libérer de l'espace");

    const strippedProjects = projects.map(p => {
        if (p.plans && p.plans.length > 0) {
            return {
                ...p,
                plans: p.plans.map(plan => ({
                    name: plan.name,
                    type: plan.type || 'application/pdf'
                }))
            };
        }
        return p;
    });

    const strippedData = JSON.stringify(strippedProjects);

    if (safeLocalStorageSet('dimensionspro_all_projects', strippedData)) {
        alert("⚠️ Espace localStorage plein !\nLes PDFs ont été retirés de la sauvegarde pour permettre l'enregistrement.\nVous devrez les ré-importer si nécessaire.");
    } else {
        alert("❌ Espace localStorage complètement plein.\nImpossible de sauvegarder même sans les PDFs.\nEssayez de supprimer des anciens projets ou PDFs.");
    }
}
