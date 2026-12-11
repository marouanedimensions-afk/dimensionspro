// ==================== GLOBAL VARIABLES ====================
let currentProfile = null;
let projects = [];
let currentTab = 0;
let storage = null;   // Firebase Storage instance
let estimationRows = [];
let estimations = [];           // Liste de tous les tableaux d'estimation
let currentEstimationId = null; // ID du tableau actuellement ouvert
let projectSearchTerm = '';
let editingIndex = null;
let currentPlanningYear = 2026;

// ==================== TOAST NOTIFICATIONS ====================
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl text-white flex items-center gap-x-2 z-[99999] shadow-2xl transition-all ${
        type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
    }`;
    toast.innerHTML = `
        <i class="fa-solid ${type === 'error' ? 'fa-triangle-exclamation' : 'fa-check-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.transition = 'all 0.3s ease';
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 2800);
}

// ==================== PASSWORD HASHING (SHA-256) ====================
async function hashPassword(password) {
    if (!password) return null;
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ==================== INDEXEDDB POUR LES PDFs (solution définitive quota) ====================
let pdfDB = null;

function initPDFDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('DimensionsProPDFs', 1);

        request.onupgradeneeded = function(event) {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('pdfs')) {
                const store = db.createObjectStore('pdfs', { keyPath: 'id' });
                store.createIndex('projectId', 'projectId', { unique: false });
            }
        };

        request.onsuccess = function(event) {
            pdfDB = event.target.result;
            console.log('[IndexedDB] Base de données PDFs initialisée');
            resolve(pdfDB);
        };

        request.onerror = function(event) {
            console.error('[IndexedDB] Erreur:', event);
            reject(event);
        };
    });
}

async function savePDFToIndexedDB(projectId, planName, base64Data, fileName = null) {
    if (!pdfDB) await initPDFDatabase();
    return new Promise((resolve, reject) => {
        const tx = pdfDB.transaction(['pdfs'], 'readwrite');
        const store = tx.objectStore('pdfs');
        const id = `${projectId}__${planName}`;
        const data = { id, projectId, planName, base64: base64Data, fileName: fileName || planName, savedAt: new Date().toISOString() };
        const req = store.put(data);
        req.onsuccess = () => resolve(true);
        req.onerror = (e) => reject(e);
    });
}

async function getPDFFromIndexedDB(projectId, planName) {
    if (!pdfDB) await initPDFDatabase();
    return new Promise((resolve) => {
        const tx = pdfDB.transaction(['pdfs'], 'readonly');
        const store = tx.objectStore('pdfs');
        const req = store.get(`${projectId}__${planName}`);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
    });
}

async function deletePDFFromIndexedDB(projectId, planName) {
    if (!pdfDB) await initPDFDatabase();
    return new Promise((resolve) => {
        const tx = pdfDB.transaction(['pdfs'], 'readwrite');
        const store = tx.objectStore('pdfs');
        const req = store.delete(`${projectId}__${planName}`);
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
    });
}
