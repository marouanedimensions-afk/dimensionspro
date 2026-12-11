// ==================== HONORAIRES ====================
function updateHonoraires() {
    const budget = parseFloat(document.getElementById('budget').value) || 0;
    const tauxHonoraires = parseFloat(document.getElementById('taux-honoraires').value) || 12;
    const tvaRate = parseFloat(document.getElementById('tva').value) || 20;

    // Calculs : TVA soustraite des honoraires
    const honorairesHT = budget * (tauxHonoraires / 100);
    const tvaAmount = honorairesHT * (tvaRate / 100);
    const netAPercevoir = honorairesHT - tvaAmount;   // TVA soustraite

    // Mise à jour du tableau
    const budgetEl = document.getElementById('budget-display');
    if (budgetEl) budgetEl.innerHTML = Math.round(budget).toLocaleString('fr-FR');

    const htEl = document.getElementById('honoraires-ht');
    if (htEl) htEl.innerHTML = Math.round(honorairesHT).toLocaleString('fr-FR');

    const tvaAmountEl = document.getElementById('tva-amount');
    if (tvaAmountEl) tvaAmountEl.innerHTML = '- ' + Math.round(tvaAmount).toLocaleString('fr-FR');

    const tvaRateDisplay = document.getElementById('tva-rate-display');
    if (tvaRateDisplay) tvaRateDisplay.innerHTML = tvaRate;

    const netEl = document.getElementById('honoraires-net');
    if (netEl) netEl.innerHTML = Math.round(netAPercevoir).toLocaleString('fr-FR');

    // Cartes résumé
    const htBig = document.getElementById('honoraires-ht-big');
    if (htBig) htBig.innerHTML = Math.round(honorairesHT).toLocaleString('fr-FR');

    const netBig = document.getElementById('honoraires-net-big');
    if (netBig) netBig.innerHTML = Math.round(netAPercevoir).toLocaleString('fr-FR');
}
