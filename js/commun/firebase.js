// ==================== FIREBASE ====================
const firebaseConfig = {
    apiKey: "AIzaSyARajgRKEstH5hMtwNDu6KckklXA7iGvF4",
    authDomain: "dimensionspro.firebaseapp.com",
    projectId: "dimensionspro",
    storageBucket: "dimensionspro.firebasestorage.app",
    messagingSenderId: "481263334393",
    appId: "1:481263334393:web:9440acff4b62bfc456c328"
};

let db, auth, isFirebaseReady = false, unsubscribeProfiles = null, unsubscribeProjects = null, unsubscribePlanning = null;

function initFirebase() {
    try {
        if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
        db = firebase.firestore(); 
        auth = firebase.auth(); 
        storage = firebase.storage();   // Firebase Storage
        isFirebaseReady = true;
        auth.signInAnonymously().then(() => { 
            console.log("%c[Firebase] Auth anonyme OK", "color:#22c55e"); 
            attachRealtimeListeners(); 
        }).catch(err => { 
            console.error("[Firebase] Erreur auth:", err); 
            showSyncError("Impossible de se connecter à Firebase"); 
        });
    } catch (e) { 
        console.error("[Firebase] Erreur d'initialisation:", e); 
        showSyncError("Firebase non disponible"); 
    }
}

function showSyncError(msg) {
    const status = document.getElementById('firebase-status');
    if (status) { status.innerHTML = `<i class="fa-solid fa-exclamation-triangle text-xs"></i> <span>${msg}</span>`; status.style.background = '#7f1d1d'; status.style.color = '#f87171'; }
}

function attachRealtimeListeners() {
    if (!isFirebaseReady || !db) return;

    if (unsubscribeProfiles) unsubscribeProfiles();
    unsubscribeProfiles = db.collection('profiles').onSnapshot((snapshot) => {
        const profiles = []; snapshot.forEach(doc => profiles.push(doc.data()));
        localStorage.setItem('dimensionspro_profiles', JSON.stringify(profiles));
        const home = document.getElementById('home-screen');
        if (home && !home.classList.contains('hidden')) loadProfilesList();
    }, err => console.error("[Firebase] Erreur profils:", err));

    if (unsubscribeProjects) unsubscribeProjects();
    unsubscribeProjects = db.collection('projects').onSnapshot((snapshot) => {
        const firebaseProjects = [];
        snapshot.forEach(doc => firebaseProjects.push(doc.data()));

        const localProjects = JSON.parse(localStorage.getItem('dimensionspro_all_projects') || '[]');

        // Fusion intelligente : on garde les plans et cover locaux
        const mergedProjects = firebaseProjects.map(fbProject => {
            const localProject = localProjects.find(p => p.id === fbProject.id);
            if (localProject) {
                if (localProject.plans && localProject.plans.length > 0) {
                    fbProject.plans = localProject.plans;
                }
                if (localProject.cover) {
                    fbProject.cover = localProject.cover;
                }
            }
            return fbProject;
        });

        localStorage.setItem('dimensionspro_all_projects', JSON.stringify(mergedProjects));

        if (currentTab === 1) renderProjectsGrid();
    }, err => console.error("[Firebase] Erreur projets:", err));

    if (unsubscribePlanning) unsubscribePlanning();
    unsubscribePlanning = db.collection('planning').onSnapshot((snapshot) => {
        const planningData = []; snapshot.forEach(doc => planningData.push(doc.data()));
        localStorage.setItem('dimensionspro_all_planning', JSON.stringify(planningData));
        if (currentTab === 2) renderPlanning();
        if (currentTab === 3) renderMyTasks();
    }, err => console.error("[Firebase] Erreur planning:", err));

    const status = document.getElementById('firebase-status');
    if (status) { status.innerHTML = `<i class="fa-solid fa-check-circle text-xs"></i> <span>Firebase connecté • Sync temps réel</span>`; status.style.background = '#166534'; status.style.color = '#4ade80'; }
}

async function forceSyncNow() {
    const container = document.getElementById('profiles-list');
    if (container) container.innerHTML = '<p class="text-zinc-400 text-sm text-center py-4"><i class="fa-solid fa-sync fa-spin mr-2"></i>Synchronisation Firebase...</p>';

    showToast("Synchronisation en cours...");

    if (!isFirebaseReady || !db) { 
        initFirebase(); 
        setTimeout(() => { if (container) loadProfilesList(); }, 1500); 
        return; 
    }

    try {
        const [profilesSnap, projectsSnap, planningSnap] = await Promise.all([
            db.collection('profiles').get(), 
            db.collection('projects').get(), 
            db.collection('planning').get()
        ]);

        // Profils
        const profiles = []; profilesSnap.forEach(d => profiles.push(d.data())); 
        localStorage.setItem('dimensionspro_profiles', JSON.stringify(profiles));

        // Projets avec fusion intelligente
        const firebaseProjects = []; projectsSnap.forEach(d => firebaseProjects.push(d.data()));
        const localProjects = JSON.parse(localStorage.getItem('dimensionspro_all_projects') || '[]');

        const mergedProjects = firebaseProjects.map(fbProject => {
            const local = localProjects.find(p => p.id === fbProject.id);
            if (local) {
                if (local.plans && local.plans.length > 0) fbProject.plans = local.plans;
                if (local.cover) fbProject.cover = local.cover;
            }
            return fbProject;
        });
        localStorage.setItem('dimensionspro_all_projects', JSON.stringify(mergedProjects));

        // Planning
        const planningData = []; planningSnap.forEach(d => planningData.push(d.data())); 
        localStorage.setItem('dimensionspro_all_planning', JSON.stringify(planningData));

        if (container) loadProfilesList();
        if (currentTab === 1) renderProjectsGrid();
        if (currentTab === 2) renderPlanning();
        if (currentTab === 3) renderMyTasks();

        showToast("Synchronisé avec Firebase !");
    } catch (e) { 
        console.error("[Firebase] Erreur forceSync:", e); 
        showToast("Erreur de synchronisation Firebase", "error");
    }
}

async function saveProfileToFirestore(profile) { if (!isFirebaseReady || !db) return; try { await db.collection('profiles').doc(profile.id).set(profile, { merge: true }); } catch (e) { console.error("[Firebase] saveProfile:", e); } }

async function saveProjectToFirestore(project) { 
    if (!isFirebaseReady || !db) return; 
    try { 
        const projectForFirebase = JSON.parse(JSON.stringify(project)); 
        if (projectForFirebase.plans) { 
            projectForFirebase.plans = projectForFirebase.plans.map(p => ({ 
                name: p.name, 
                type: p.type || 'application/pdf', 
                uploadedAt: new Date().toISOString() 
            })); 
        } 
        await db.collection('projects').doc(project.id).set(projectForFirebase, { merge: true }); 
    } catch (e) { 
        console.warn("[Firebase] Project sync skipped (probablement trop gros)"); 
    } 
}

async function savePlanningToFirestore(task) { if (!isFirebaseReady || !db) return; try { await db.collection('planning').doc(task.id).set(task, { merge: true }); } catch (e) { console.error("[Firebase] savePlanning:", e); } }

async function deleteProfileFromFirestore(profileId) { if (!isFirebaseReady || !db) return; try { await db.collection('profiles').doc(profileId).delete(); } catch (e) { console.error("[Firebase] deleteProfile:", e); } }

// NOUVELLE FONCTION - Suppression projet dans Firebase
async function deleteProjectFromFirestore(projectId) {
    if (!isFirebaseReady || !db) return;
    try {
        await db.collection('projects').doc(projectId).delete();
        console.log("[Firebase] Projet supprimé:", projectId);
    } catch (e) {
        console.error("[Firebase] deleteProject:", e);
    }
}
