// ==================== BELLE MODAL CHANGER MOT DE PASSE ====================
window.setPassword = function() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/90 z-[99999] flex items-center justify-center';
    modal.innerHTML = `
        <div class="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-md mx-4 overflow-hidden">
            <div class="px-8 py-6 border-b border-zinc-700">
                <h3 class="text-2xl font-bold">Changer le mot de passe</h3>
            </div>
            <div class="p-8 space-y-4">
                <div>
                    <label class="text-sm text-zinc-400">Nouveau mot de passe</label>
                    <input id="mp-new" type="password" class="w-full bg-zinc-800 border border-zinc-600 rounded-2xl px-4 py-3 text-lg">
                </div>
                <div>
                    <label class="text-sm text-zinc-400">Confirmer le nouveau mot de passe</label>
                    <input id="mp-confirm" type="password" class="w-full bg-zinc-800 border border-zinc-600 rounded-2xl px-4 py-3 text-lg">
                </div>
            </div>
            <div class="px-8 py-6 border-t border-zinc-700 bg-zinc-950 flex gap-x-3">
                <button onclick="this.closest('.fixed').remove()" class="flex-1 py-3 bg-zinc-700 rounded-2xl">Annuler</button>
                <button onclick="validerMotDePasseModal(this)" class="flex-1 py-3 bg-orange-500 text-white rounded-2xl font-bold">Enregistrer</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
};

// ==================== CHANGER EMAIL ====================
window.changeEmail = function() {
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const profile = profiles.find(p => p.id === currentProfile);
    if (!profile) return;

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/90 z-[99999] flex items-center justify-center';
    modal.innerHTML = `
        <div class="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-md mx-4 overflow-hidden">
            <div class="px-8 py-6 border-b border-zinc-700">
                <h3 class="text-2xl font-bold">Changer l'email</h3>
                <p class="text-sm text-zinc-400 mt-1">Email actuel : <span class="text-orange-400">${profile.email || 'Non défini'}</span></p>
            </div>
            <div class="p-8 space-y-4">
                <div>
                    <label class="text-sm text-zinc-400">Nouvel email</label>
                    <input id="email-new" type="email" value="${profile.email || ''}" 
                           class="w-full bg-zinc-800 border border-zinc-600 rounded-2xl px-4 py-3 text-lg">
                </div>
            </div>
            <div class="px-8 py-6 border-t border-zinc-700 bg-zinc-950 flex gap-x-3">
                <button onclick="this.closest('.fixed').remove()" class="flex-1 py-3 bg-zinc-700 rounded-2xl">Annuler</button>
                <button onclick="validerEmailModal(this)" class="flex-1 py-3 bg-orange-500 text-white rounded-2xl font-bold">Enregistrer</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
};

window.validerEmailModal = function(btn) {
    const modal = btn.closest('.fixed');
    const newEmail = modal.querySelector('#email-new').value.trim();

    if (!newEmail || !newEmail.includes('@')) {
        showToast("Veuillez entrer un email valide", "error");
        return;
    }

    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const idx = profiles.findIndex(p => p.id === currentProfile);
    if (idx === -1) return;

    profiles[idx].email = newEmail;
    localStorage.setItem('dimensionspro_profiles', JSON.stringify(profiles));

    // Mettre à jour l'input dans les paramètres si ouvert
    const emailInput = document.getElementById('settings-email');
    if (emailInput) emailInput.value = newEmail;

    modal.remove();
    showToast("Email mis à jour avec succès !");

    // Recharger les settings pour mettre à jour le statut
    setTimeout(() => {
        const settingsModal = document.getElementById('settings-modal');
        if (settingsModal && settingsModal.classList.contains('flex')) {
            closeSettingsModal();
            setTimeout(() => showSettingsModal(), 150);
        }
    }, 800);
};

window.validerMotDePasseModal = async function(btn) {
    const modal = btn.closest('.fixed');
    const newPass = modal.querySelector('#mp-new').value;
    const confirmPass = modal.querySelector('#mp-confirm').value;

    if (!newPass || newPass.length < 4) {
        alert("Le mot de passe doit faire au moins 4 caractères.");
        return;
    }
    if (newPass !== confirmPass) {
        alert("Les deux mots de passe ne correspondent pas.");
        return;
    }

    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const idx = profiles.findIndex(p => p.id === currentProfile);
    profiles[idx].passwordHash = await hashPassword(newPass); // Use hash
    // Remove old plain password if exists
    if (profiles[idx].password) delete profiles[idx].password;
    localStorage.setItem('dimensionspro_profiles', JSON.stringify(profiles));

    modal.remove();

    const toast = document.createElement('div');
    toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-6 py-3 rounded-2xl z-[99999]';
    toast.innerHTML = '✅ Mot de passe mis à jour avec succès !';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
};
