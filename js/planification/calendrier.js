// ==================== PLANIFICATION ====================
function renderPlanning() {
    document.getElementById('current-year').innerHTML = currentPlanningYear;
    const grid = document.getElementById('months-grid'); grid.innerHTML = '';
    const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    const myTasks = allPlanning.filter(task => task.assignedProfiles && task.assignedProfiles.includes(currentProfile));
    months.forEach((monthName, monthIndex) => {
        const monthTasks = myTasks.filter(t => {
            if (t.year !== undefined && t.month !== undefined) return t.year === currentPlanningYear && t.month === monthIndex;
            if (!t.date) return false; const taskDate = new Date(t.date); return taskDate.getFullYear() === currentPlanningYear && taskDate.getMonth() === monthIndex;
        });
        const monthHTML = `<div onclick="showMonthCalendar(${monthIndex})" class="glass rounded-3xl p-6 border border-zinc-800 cursor-pointer hover:border-orange-500 transition-all"><div class="flex justify-between items-center mb-4"><h4 class="font-bold text-xl">${monthName}</h4><span class="text-sm text-orange-400 font-semibold">${monthTasks.length} tâche(s)</span></div><div class="flex flex-wrap gap-2">${monthTasks.length > 0 ? monthTasks.slice(0, 3).map(task => `<div class="text-xs bg-zinc-900 px-2 py-1 rounded">${task.day || new Date(task.date).getDate()}</div>`).join('') : '<span class="text-xs text-zinc-500">Aucune tâche</span>'}${monthTasks.length > 3 ? `<span class="text-xs text-zinc-400">+${monthTasks.length - 3}</span>` : ''}</div></div>`;
        grid.innerHTML += monthHTML;
    });
}

function changeYear(delta) { currentPlanningYear += delta; renderPlanning(); }

function showMonthCalendar(monthIndex) {
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');
    let myTasks = allPlanning.filter(task => {
        if (task.year !== undefined && task.month !== undefined) return task.year === currentPlanningYear && task.month === monthIndex;
        if (!task.date) return false; 
        const taskDate = new Date(task.date); 
        return taskDate.getFullYear() === currentPlanningYear && taskDate.getMonth() === monthIndex;
    });

    const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/80 z-[99999] flex items-center justify-center p-4';

    modal.innerHTML = `
        <div class="bg-white rounded-3xl w-full max-w-5xl max-h-[92vh] overflow-auto shadow-2xl">
            <!-- Header -->
            <div class="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
                <div>
                    <h3 class="text-3xl font-bold text-zinc-900">${monthNames[monthIndex]} ${currentPlanningYear}</h3>
                    <p class="text-zinc-500">${myTasks.length} tâche(s) planifiée(s)</p>
                </div>
                <button onclick="this.closest('.fixed').remove()" class="text-3xl text-zinc-400 hover:text-zinc-600">×</button>
            </div>

            <!-- Search Bar -->
            <div class="p-6 border-b bg-zinc-50">
                <div class="relative">
                    <input type="text" id="month-search" placeholder="Rechercher un projet..." 
                           class="w-full bg-white border border-zinc-300 focus:border-orange-500 rounded-2xl pl-12 py-3 text-lg outline-none">
                    <i class="fa-solid fa-search absolute left-5 top-4 text-zinc-400"></i>
                </div>
            </div>

            <!-- Calendar Grid -->
            <div class="p-6">
                <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3" id="calendar-grid">
                    ${(() => {
                        const daysInMonth = new Date(currentPlanningYear, monthIndex + 1, 0).getDate();
                        return Array.from({length: daysInMonth}, (_, i) => {
                            const day = i + 1;
                            const dayTasks = myTasks.filter(t => {
                                if (t.day !== undefined) return t.day === day;
                                return new Date(t.date).getDate() === day;
                            });
                            return `
                                <div class="border border-zinc-200 rounded-2xl p-4 min-h-[110px] bg-white">
                                    <div class="font-bold text-lg mb-2 flex items-center justify-between text-zinc-800">
                                        <span>${day}</span>
                                        ${dayTasks.length > 0 ? `<span class="text-xs bg-orange-500 text-white px-2 py-0.5 rounded-full">${dayTasks.length}</span>` : ''}
                                    </div>
                                    ${dayTasks.length > 0 
                                        ? dayTasks.map(task => `
                                            <div onclick="showProjectDetails('${task.id}'); this.closest('.fixed').remove();" 
                                                 class="text-sm bg-zinc-100 hover:bg-orange-100 cursor-pointer rounded-xl px-3 py-1.5 mb-1.5 text-zinc-800 font-medium">
                                                ${task.projectName}
                                            </div>`).join('')
                                        : '<div class="text-xs text-zinc-400 italic mt-2">Aucune tâche</div>'
                                    }
                                </div>
                            `;
                        }).join('');
                    })()}
                </div>
            </div>

            <!-- Search Results -->
            <div id="search-results" class="hidden p-6 border-t"></div>
        </div>
    `;

    document.body.appendChild(modal);

    // Search functionality
    const searchInput = modal.querySelector('#month-search');
    const searchResults = modal.querySelector('#search-results');
    const calendarGrid = modal.querySelector('#calendar-grid');

    searchInput.oninput = () => {
        const term = searchInput.value.toLowerCase().trim();

        if (!term) {
            searchResults.classList.add('hidden');
            calendarGrid.style.display = 'grid';
            return;
        }

        calendarGrid.style.display = 'none';
        searchResults.classList.remove('hidden');

        const filtered = myTasks.filter(task => 
            task.projectName.toLowerCase().includes(term)
        );

        if (filtered.length === 0) {
            searchResults.innerHTML = `<p class="text-center text-zinc-500 py-8">Aucun projet trouvé pour "${term}"</p>`;
            return;
        }

        let html = `<h4 class="font-semibold text-zinc-700 mb-4">Résultats pour "${term}"</h4><div class="space-y-3">`;

        filtered.forEach(task => {
            const taskProfiles = task.assignedProfiles ? task.assignedProfiles.map(id => {
                const p = profiles.find(pr => pr.id === id);
                return p ? (p.nom || p.name) : 'Inconnu';
            }).join(', ') : 'Aucun';

            html += `
                <div onclick="showProjectDetails('${task.id}'); this.closest('.fixed').remove();" 
                     class="flex justify-between items-center bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-2xl p-4 cursor-pointer">
                    <div>
                        <div class="font-semibold text-zinc-900">${task.projectName}</div>
                        <div class="text-sm text-zinc-500">${new Date(task.date).toLocaleDateString('fr-FR')}</div>
                    </div>
                    <div class="text-right">
                        <div class="text-xs text-zinc-400">Profils</div>
                        <div class="text-sm text-zinc-700">${taskProfiles}</div>
                    </div>
                </div>
            `;
        });

        html += `</div>`;
        searchResults.innerHTML = html;
    };
}

function showPlanningModal() {
    const profiles = JSON.parse(localStorage.getItem('dimensionspro_profiles') || '[]');
    const container = document.getElementById('planning-profiles-list'); container.innerHTML = '';
    profiles.forEach(profile => {
        const displayName = profile.nom || profile.name || 'Utilisateur';
        const div = document.createElement('div');
        div.className = 'flex items-center gap-x-3 p-2 hover:bg-zinc-800 rounded-xl cursor-pointer';
        div.innerHTML = `<input type="checkbox" id="profile-${profile.id}" value="${profile.id}" class="w-4 h-4 accent-orange-500"><label for="profile-${profile.id}" class="flex-1 cursor-pointer"><div class="font-medium">${displayName}</div></label>`;
        container.appendChild(div);
    });

    // Reset to single day by default
    const singleRadio = document.querySelector('input[name="planning-type"][value="single"]');
    if (singleRadio) singleRadio.checked = true;
    document.getElementById('single-day-inputs').style.opacity = '1';
    document.getElementById('multiple-days-input').classList.add('hidden');

    document.getElementById('planning-modal').classList.remove('hidden'); document.getElementById('planning-modal').classList.add('flex');
}

function closePlanningModal() { document.getElementById('planning-modal').classList.remove('flex'); document.getElementById('planning-modal').classList.add('hidden'); }

function togglePlanningType() {
    const singleInputs = document.getElementById('single-day-inputs');
    const multipleInput = document.getElementById('multiple-days-input');
    const checked = document.querySelector('input[name="planning-type"]:checked').value;

    if (checked === 'multiple') {
        singleInputs.style.opacity = '0.7';
        multipleInput.classList.remove('hidden');
    } else {
        singleInputs.style.opacity = '1';
        multipleInput.classList.add('hidden');
    }
}

function savePlanningTask() {
    const projectName = document.getElementById('planning-project-name').value.trim();
    if (!projectName) { alert("Veuillez entrer un nom de projet"); return; }

    const year = parseInt(document.getElementById('planning-year').value);
    const month = parseInt(document.getElementById('planning-month').value);
    const day = parseInt(document.getElementById('planning-day').value);

    const checkboxes = document.querySelectorAll('#planning-profiles-list input[type="checkbox"]:checked');
    const assignedProfiles = Array.from(checkboxes).map(cb => cb.value);
    if (assignedProfiles.length === 0) { alert("Veuillez sélectionner au moins un profil"); return; }

    const planningType = document.querySelector('input[name="planning-type"]:checked').value;
    const allPlanning = JSON.parse(localStorage.getItem('dimensionspro_all_planning') || '[]');

    const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

    if (planningType === 'single') {
        // === Un seul jour ===
        const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        if (day < 1 || day > daysInMonth) { alert(`Jour invalide ! Ce mois a ${daysInMonth} jours.`); return; }

        allPlanning.push({
            id: 'plan_' + Date.now(),
            projectName: projectName,
            date: dateString,
            year: year,
            month: month,
            day: day,
            assignedProfiles: assignedProfiles,
            createdBy: currentProfile,
            created: new Date().toISOString()
        });

        const dateLabel = `${day} ${monthNames[month]} ${year}`;
        assignedProfiles.forEach(profileId => {
            if (profileId !== currentProfile) sendNotification(profileId, `Vous avez été ajouté au projet "${projectName}" le ${dateLabel}`);
        });

    } else {
        // === Plusieurs jours (personnalisé) ===
        const duration = parseInt(document.getElementById('planning-duration').value) || 5;
        let currentDate = new Date(year, month, day);

        for (let i = 0; i < duration; i++) {
            const d = new Date(currentDate);
            const taskYear = d.getFullYear();
            const taskMonth = d.getMonth();
            const taskDay = d.getDate();

            const dateString = `${taskYear}-${String(taskMonth + 1).padStart(2, '0')}-${String(taskDay).padStart(2, '0')}`;

            allPlanning.push({
                id: 'plan_' + Date.now() + '_' + i,
                projectName: projectName,
                date: dateString,
                year: taskYear,
                month: taskMonth,
                day: taskDay,
                assignedProfiles: assignedProfiles,
                createdBy: currentProfile,
                created: new Date().toISOString(),
                durationDays: duration
            });

            currentDate.setDate(currentDate.getDate() + 1);
        }

        const startLabel = `${day} ${monthNames[month]}`;
        assignedProfiles.forEach(profileId => {
            if (profileId !== currentProfile) {
                sendNotification(profileId, `Vous avez été ajouté au projet "${projectName}" pour ${duration} jours à partir du ${startLabel}`);
            }
        });
    }

    localStorage.setItem('dimensionspro_all_planning', JSON.stringify(allPlanning));

    // Mettre à jour le badge
    if (assignedProfiles.includes(currentProfile)) {
        updateNotificationBadge();
    }

    closePlanningModal();
    renderPlanning();

    const toastMsg = planningType === 'week' 
        ? `✅ Projet "${projectName}" ajouté pour toute la semaine !` 
        : `✅ Projet "${projectName}" ajouté !`;

    const toast = document.createElement('div');
    toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-6 py-3 rounded-2xl';
    toast.innerHTML = toastMsg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}
