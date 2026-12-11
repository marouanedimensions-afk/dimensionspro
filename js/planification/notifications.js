function sendNotification(profileId, message) {
    const notifications = JSON.parse(localStorage.getItem('dimensionspro_notifications_' + profileId) || '[]');
    notifications.unshift({ id: Date.now(), message: message, read: false, date: new Date().toISOString() });
    localStorage.setItem('dimensionspro_notifications_' + profileId, JSON.stringify(notifications));
}

function updateNotificationBadge() {
    const notifications = JSON.parse(localStorage.getItem('dimensionspro_notifications_' + currentProfile) || '[]');
    const unread = notifications.filter(n => !n.read).length;
    const badge = document.getElementById('notification-badge');
    if (unread > 0) { badge.textContent = unread > 9 ? '9+' : unread; badge.classList.remove('hidden'); } else { badge.classList.add('hidden'); }
}

function showNotifications() {
    const notifications = JSON.parse(localStorage.getItem('dimensionspro_notifications_' + currentProfile) || '[]');
    const container = document.getElementById('notifications-list'); container.innerHTML = '';

    if (notifications.length === 0) {
        container.innerHTML = '<p class="text-zinc-400 text-center py-8">Aucune notification</p>';
    } else {
        notifications.forEach((notif, index) => {
            const div = document.createElement('div');
            div.className = `p-4 pr-10 rounded-2xl relative ${notif.read ? 'bg-zinc-900' : 'bg-zinc-800 border border-orange-500'}`;

            div.innerHTML = `
                <div class="text-sm pr-6">${notif.message}</div>
                <div class="text-xs text-zinc-500 mt-1">${new Date(notif.date).toLocaleDateString('fr-FR')}</div>

                <!-- Bouton supprimer -->
                <button onclick="event.stopImmediatePropagation(); deleteNotification(${index}, this)" 
                        class="absolute top-3 right-3 text-red-400 hover:text-red-500 p-1">
                    <i class="fa-solid fa-times"></i>
                </button>
            `;

            // Cliquer sur la notif la marque comme lue
            div.onclick = () => markNotificationAsRead(index);
            container.appendChild(div);
        });
    }

    // Ajouter bouton "Tout supprimer" si il y a des notifications
    if (notifications.length > 0) {
        const deleteAllBtn = document.createElement('button');
        deleteAllBtn.className = 'mt-4 w-full py-2 text-sm text-red-400 hover:text-red-500 flex items-center justify-center gap-x-2';
        deleteAllBtn.innerHTML = `<i class="fa-solid fa-trash"></i> <span>Tout supprimer</span>`;
        deleteAllBtn.onclick = deleteAllNotifications;
        container.appendChild(deleteAllBtn);
    }

    document.getElementById('notifications-modal').classList.remove('hidden'); 
    document.getElementById('notifications-modal').classList.add('flex');
}

function markNotificationAsRead(index) {
    const notifications = JSON.parse(localStorage.getItem('dimensionspro_notifications_' + currentProfile) || '[]');
    notifications[index].read = true; localStorage.setItem('dimensionspro_notifications_' + currentProfile, JSON.stringify(notifications));
    closeNotifications();
    updateNotificationBadge();
}

function closeNotifications() { 
    document.getElementById('notifications-modal').classList.remove('flex'); 
    document.getElementById('notifications-modal').classList.add('hidden'); 
    updateNotificationBadge(); 
}

// Supprimer une notification
function deleteNotification(index, element) {
    if (!confirm("Supprimer cette notification ?")) return;

    let notifications = JSON.parse(localStorage.getItem('dimensionspro_notifications_' + currentProfile) || '[]');
    notifications.splice(index, 1);
    localStorage.setItem('dimensionspro_notifications_' + currentProfile, JSON.stringify(notifications));

    // Recharger la liste
    showNotifications();
    updateNotificationBadge();
}

// Supprimer toutes les notifications
function deleteAllNotifications() {
    if (!confirm("Supprimer toutes les notifications ?")) return;

    localStorage.removeItem('dimensionspro_notifications_' + currentProfile);
    showNotifications();
    updateNotificationBadge();
}
