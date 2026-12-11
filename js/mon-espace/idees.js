// Idées
function renderIdeas() {
    const container = document.getElementById('myspace-ideas');
    if (!container) return;
    const data = getMySpaceData();
    container.innerHTML = '';

    if (data.ideas.length === 0) {
        container.innerHTML = `<p class="text-zinc-500 text-sm col-span-full italic">Aucune idée pour le moment.</p>`;
        return;
    }

    data.ideas.forEach((idea, index) => {
        const div = document.createElement('div');
        div.className = `group bg-zinc-950 border border-yellow-500/30 hover:border-yellow-400/60 rounded-3xl p-4 text-sm cursor-pointer transition-all`;

        div.onclick = () => {
            // Simple edit via prompt for now (or we can make rich modal later)
            const newText = prompt("Modifier l'idée :", idea.text);
            if (newText !== null) {
                const data = getMySpaceData();
                data.ideas[index].text = newText.trim();
                saveMySpaceData(data);
                renderIdeas();
            }
        };

        div.innerHTML = `
            <div class="flex justify-between items-start gap-x-3">
                <div class="flex-1">${idea.text}</div>
                <button onclick="event.stopImmediatePropagation(); deleteIdea(${index});" 
                        class="text-yellow-400/70 hover:text-red-400 opacity-70 group-hover:opacity-100">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(div);
    });
}

function addIdea() {
    showRichTextModal({
        title: "Nouvelle idée / Référence",
        placeholder: "Note ton idée, référence matériau, concept...",
        onSave: (content) => {
            if (!content || !content.trim()) return;
            const data = getMySpaceData();
            data.ideas.unshift({ 
                id: Date.now(), 
                text: content, 
                created: new Date().toISOString() 
            });
            saveMySpaceData(data);
            renderIdeas();
            showToast("Idée ajoutée !");
        }
    });
}

function deleteIdea(index) {
    const data = getMySpaceData();
    data.ideas.splice(index, 1);
    saveMySpaceData(data);
    renderIdeas();
}
