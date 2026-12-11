// ==================== INITIALIZATION ====================
function initializeApp() {
    showHomeScreen();
    setTimeout(() => { if (currentProfile) updateNotificationBadge(); }, 1000);
}

window.onload = function() {
    cleanupOrphanedData();
    initPDFDatabase();
    initFirebase();
    initializeApp();
};
