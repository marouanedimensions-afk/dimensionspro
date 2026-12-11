// Rappels
function renderReminders() {
    const container = document.getElementById('myspace-reminders');
    if (!container) return;
    const data = getMySpaceData();
    container.innerHTML = '';

    if (data.reminders.length === 0) {
        container.innerHTML = `<p class="text-zinc-500 text-sm italic">Aucun rappel.</p>`;
        return;
    }

    data.reminders.sort((a,b) => new Date(a.due) - new Date(b.due));

    data.reminders.forEach((rem, index) => {
        const isPast = new Date(rem.due) < new Date();
        const dueDate = new Date(rem.due);
        const timeStr = dueDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        const dateStr = dueDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

        const div = document.createElement('div');
        div.className = `group bg-zinc-950 border ${isPast ? 'border-red-500/60 bg-red-950/10' : 'border-zinc-700 hover:border-orange-400/60'} rounded-3xl p-4 text-sm cursor-pointer transition-all active:scale-[0.985] shadow-sm hover:shadow-md`;

        div.onclick = (e) => {
            if (!e.target.closest('button')) {
                showReminderModal(rem);
            }
        };

        // Priority styling
        let priorityBadge = '';
        const prio = rem.priority || 'medium';
        if (prio === 'high') {
            priorityBadge = `<span class="text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 font-medium">Haute</span>`;
        } else if (prio === 'low') {
            priorityBadge = `<span class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-medium">Basse</span>`;
        } else {
            priorityBadge = `<span class="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 font-medium">Moyenne</span>`;
        }

        div.innerHTML = `
            <div class="flex items-start justify-between gap-x-3">
                <div class="flex-1">
                    <div class="font-medium leading-snug pr-2">${rem.text}</div>
                    <div class="flex items-center gap-x-2 mt-2 flex-wrap">
                        <div class="inline-flex items-center gap-x-1.5 text-xs px-3 py-1 rounded-full ${isPast ? 'bg-red-500/20 text-red-400' : 'bg-zinc-800 text-zinc-400'}">
                            <i class="fa-solid fa-clock text-xs"></i>
                            <span>${dateStr} • ${timeStr}</span>
                        </div>
                        ${priorityBadge}
                    </div>
                </div>

                <div class="flex flex-col items-end gap-y-1 opacity-70 group-hover:opacity-100 transition-all">
                    <button onclick="event.stopImmediatePropagation(); deleteReminder(${index});" 
                            class="text-red-400 hover:text-red-500 p-1">
                        <i class="fa-solid fa-trash text-sm"></i>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

function addReminder() {
    showReminderModal();
}

function showReminderModal(existingReminder = null) {
    const isEdit = !!existingReminder;
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/90 z-[99999] flex items-center justify-center p-4';

    const defaultDate = existingReminder?.due?.split('T')[0] || new Date().toISOString().split('T')[0];
    const defaultTime = existingReminder?.due?.split('T')[1]?.substring(0,5) || '09:00';

    modal.innerHTML = `
        <div class="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div class="px-6 py-4 border-b border-zinc-700 flex justify-between items-center">
                <h3 class="text-xl font-bold">${isEdit ? 'Modifier le rappel' : 'Nouveau rappel'}</h3>
                <button onclick="this.closest('.fixed').remove()" class="text-2xl text-zinc-400 hover:text-white">×</button>
            </div>

            <div class="p-6 space-y-5">
                <!-- Description -->
                <div>
                    <label class="block text-sm text-zinc-400 mb-1.5">Description du rappel</label>
                    <textarea id="reminder-text" class="w-full bg-zinc-950 border border-zinc-700 rounded-2xl p-4 h-24 resize-y" 
                              placeholder="Ex: Envoyer le dossier APS à M. Benali">${existingReminder?.text || ''}</textarea>
                </div>

                <!-- Priorité -->
                <div>
                    <label class="block text-sm text-zinc-400 mb-2">Priorité</label>
                    <div class="flex gap-x-2" id="priority-buttons">
                        <button type="button" data-priority="high" 
                                class="priority-btn flex-1 py-2 rounded-2xl text-sm font-medium border transition-all ${existingReminder?.priority === 'high' ? 'bg-red-500 border-red-500 text-white' : 'bg-zinc-800 border-zinc-600 hover:border-red-400'}">
                            <i class="fa-solid fa-exclamation-triangle mr-1"></i> Haute
                        </button>
                        <button type="button" data-priority="medium" 
                                class="priority-btn flex-1 py-2 rounded-2xl text-sm font-medium border transition-all ${(!existingReminder || existingReminder?.priority === 'medium') ? 'bg-orange-500 border-orange-500 text-white' : 'bg-zinc-800 border-zinc-600 hover:border-orange-400'}">
                            <i class="fa-solid fa-minus mr-1"></i> Moyenne
                        </button>
                        <button type="button" data-priority="low" 
                                class="priority-btn flex-1 py-2 rounded-2xl text-sm font-medium border transition-all ${existingReminder?.priority === 'low' ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-zinc-800 border-zinc-600 hover:border-emerald-400'}">
                            <i class="fa-solid fa-arrow-down mr-1"></i> Basse
                        </button>
                    </div>
                </div>

                <!-- Date & Heure -->
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm text-zinc-400 mb-1.5">Date d'échéance</label>
                        <input type="date" id="reminder-date" value="${defaultDate}" 
                               class="w-full bg-zinc-950 border border-zinc-700 rounded-2xl px-4 py-3">
                    </div>
                    <div>
                        <label class="block text-sm text-zinc-400 mb-1.5">Heure</label>
                        <input type="time" id="reminder-time" value="${defaultTime}" 
                               class="w-full bg-zinc-950 border border-zinc-700 rounded-2xl px-4 py-3">
                    </div>
                </div>
            </div>

            <div class="px-6 py-4 border-t border-zinc-700 bg-zinc-950 flex justify-end gap-x-3">
                <button onclick="this.closest('.fixed').remove()" class="px-6 py-2.5 bg-zinc-700 hover:bg-zinc-600 rounded-2xl">Annuler</button>
                <button onclick="saveReminderFromModal(this, ${isEdit ? `'${existingReminder.id}'` : 'null'})" 
                        class="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-2xl">
                    ${isEdit ? 'Mettre à jour' : 'Créer le rappel'}
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Priority buttons interactivity
    setTimeout(() => {
        const priorityBtns = modal.querySelectorAll('.priority-btn');
        let selectedPriority = existingReminder?.priority || 'medium';

        priorityBtns.forEach(btn => {
            btn.onclick = () => {
                priorityBtns.forEach(b => b.classList.remove('bg-red-500', 'bg-orange-500', 'bg-emerald-500', 'border-red-500', 'border-orange-500', 'border-emerald-500', 'text-white'));
                priorityBtns.forEach(b => b.classList.add('bg-zinc-800', 'border-zinc-600'));

                const prio = btn.dataset.priority;
                if (prio === 'high') btn.classList.add('bg-red-500', 'border-red-500', 'text-white');
                else if (prio === 'medium') btn.classList.add('bg-orange-500', 'border-orange-500', 'text-white');
                else btn.classList.add('bg-emerald-500', 'border-emerald-500', 'text-white');

                modal._selectedPriority = prio;
            };
        });

        modal._selectedPriority = selectedPriority;
    }, 80);
}

window.saveReminderFromModal = function(btn, existingId) {
    const modal = btn.closest('.fixed');
    const text = modal.querySelector('#reminder-text').value.trim();
    const date = modal.querySelector('#reminder-date').value;
    const time = modal.querySelector('#reminder-time').value;

    if (!text || !date) {
        showToast("Description et date sont obligatoires", "error");
        return;
    }

    const dueDateTime = `${date}T${time || '09:00'}`;
    const priority = modal._selectedPriority || 'medium';

    const data = getMySpaceData();

    if (existingId) {
        const reminder = data.reminders.find(r => r.id == existingId);
        if (reminder) {
            reminder.text = text;
            reminder.due = dueDateTime;
            reminder.priority = priority;
        }
    } else {
        data.reminders.push({
            id: Date.now(),
            text: text,
            due: dueDateTime,
            priority: priority,
            created: new Date().toISOString(),
            notified: false
        });
    }

    saveMySpaceData(data);
    modal.remove();
    renderReminders();
    showToast(existingId ? "Rappel mis à jour !" : "Rappel créé !");
};

function deleteReminder(index) {
    const data = getMySpaceData();
    data.reminders.splice(index, 1);
    saveMySpaceData(data);
    renderReminders();
}
