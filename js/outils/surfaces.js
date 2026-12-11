// ==================== SURFACES ====================
function calculateSurfaces() {
    const terrain = parseFloat(document.getElementById('surface-terrain').value) || 0;
    const rdc = parseFloat(document.getElementById('surface-rdc').value) || 0;
    const etages = parseFloat(document.getElementById('nb-etages').value) || 0;
    const surfaceEtage = parseFloat(document.getElementById('surface-etage').value) || 0;
    const cos = parseFloat(document.getElementById('cos').value) || 0;

    const plancher = rdc + (etages * surfaceEtage);
    const habitable = Math.round(plancher * 0.81);

    // Calcul COS : Surface constructible = Terrain × COS%
    const surfaceConstructible = Math.round(terrain * (cos / 100));

    // Mise à jour des affichages
    document.getElementById('surface-plancher').innerHTML = plancher.toLocaleString('fr-FR');
    document.getElementById('surface-habitable').innerHTML = habitable.toLocaleString('fr-FR');

    const cosEl = document.getElementById('surface-cos');
    if (cosEl) cosEl.innerHTML = surfaceConstructible.toLocaleString('fr-FR');
}
