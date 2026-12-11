// ============================================================
//  CHARGEMENT DE L'APPLICATION
//  1. Insère chaque morceau de page (balises data-include)
//  2. Charge les scripts dans l'ordre de window.DIMENSIONS_SCRIPTS
//  3. Lance le démarrage (window.onload défini dans js/demarrage.js)
//
//  Ce fichier n'a normalement pas besoin d'être modifié.
//  Pour ajouter un script : l'ajouter à la liste dans index.html.
// ============================================================
(function () {
    async function insererPages(racine) {
        const blocs = Array.from(racine.querySelectorAll('[data-include]'));
        await Promise.all(blocs.map(async (bloc) => {
            const chemin = bloc.getAttribute('data-include');
            const reponse = await fetch(chemin, { cache: 'no-cache' });
            if (!reponse.ok) throw new Error('Page introuvable : ' + chemin);
            const modele = document.createElement('template');
            modele.innerHTML = await reponse.text();
            await insererPages(modele.content);   // pages imbriquées (ex. outils)
            bloc.replaceWith(modele.content);
        }));
    }

    function chargerScript(src) {
        return new Promise((ok, erreur) => {
            const s = document.createElement('script');
            s.src = src;
            s.onload = ok;
            s.onerror = () => erreur(new Error('Script introuvable : ' + src));
            document.body.appendChild(s);
        });
    }

    function pageChargee() {
        return new Promise((ok) => {
            if (document.readyState === 'complete') ok();
            else window.addEventListener('load', ok, { once: true });
        });
    }

    async function demarrer() {
        try {
            await insererPages(document);
            await pageChargee();
            for (const src of window.DIMENSIONS_SCRIPTS) await chargerScript(src);
            if (typeof window.onload === 'function') window.onload();
        } catch (e) {
            console.error(e);
            document.body.insertAdjacentHTML('afterbegin',
                '<div style="background:#b91c1c;color:#fff;padding:12px;font-family:sans-serif">' +
                'Erreur de chargement : ' + e.message +
                (location.protocol === 'file:' ? ' — ouvrez le site via un serveur (Vercel ou serveur local), pas en double-cliquant sur le fichier.' : '') +
                '</div>');
        }
    }

    demarrer();
})();
