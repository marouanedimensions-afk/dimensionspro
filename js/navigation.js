// ==================== TABS ====================
function switchTab(tabIndex) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('[id^="tab-"]').forEach(el => el.classList.remove('active'));
    document.getElementById('content-' + tabIndex).classList.add('active');
    document.getElementById('tab-' + tabIndex).classList.add('active');
    currentTab = tabIndex;
    if (tabIndex === 1) renderProjectsGrid();
    if (tabIndex === 2) renderPlanning();
    if (tabIndex === 3) renderMyTasks();
    if (tabIndex === 4) renderMySpace();
}

function showTool(tool) {
    document.querySelectorAll('.tool-content').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.tool-content').forEach(el => el.classList.remove('active'));
    document.getElementById('tool-' + tool + '-content').classList.remove('hidden');
    document.getElementById('tool-' + tool + '-content').classList.add('active');
    document.querySelectorAll('.tool-btn').forEach(el => el.classList.remove('active'));
    document.getElementById('tool-' + tool).classList.add('active');

    // Initialiser les calculateurs quand on ouvre les onglets
    if (tool === 'honoraires') {
        setTimeout(() => {
            if (typeof updateHonoraires === 'function') updateHonoraires();
        }, 50);
    }
    if (tool === 'surfaces') {
        setTimeout(() => {
            if (typeof calculateSurfaces === 'function') calculateSurfaces();
        }, 50);
    }
}
