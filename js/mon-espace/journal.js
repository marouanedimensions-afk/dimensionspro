// Journal
function loadJournal() {
    const textarea = document.getElementById('journal-text');
    if (!textarea) return;
    const data = getMySpaceData();
    textarea.value = data.journal || '';
}

// Vérifie les rappels arrivés à échéance et crée des notifications
function checkDueReminders() {
    if (!currentProfile) return;

    const data = getMySpaceData();
    const now = new Date();
    let hasChanges = false;

    data.reminders.forEach(reminder => {
        if (reminder.notified) return;

        const dueDate = new Date(reminder.due);
        if (dueDate <= now) {
            // Créer une notification dans le système de l'app
            const notifMessage = `🔔 Rappel : ${reminder.text}`;
            sendNotification(currentProfile, notifMessage);

            reminder.notified = true;
            hasChanges = true;

            // Toast immédiat si on est dans Mon Espace
            if (currentTab === 4) {
                showToast(`Rappel arrivé à échéance : ${reminder.text}`, 'error');
            }
        }
    });

    if (hasChanges) {
        saveMySpaceData(data);
        // Mettre à jour le badge de notification
        if (typeof updateNotificationBadge === 'function') {
            updateNotificationBadge();
        }
    }
}

function saveJournal() {
    const textarea = document.getElementById('journal-text');
    if (!textarea) return;
    const data = getMySpaceData();
    data.journal = textarea.value;
    saveMySpaceData(data);
}
