// ==================== MON ESPACE PRIVÉ ====================
function getMySpaceData() {
    if (!currentProfile) return { notes: [], reminders: [], ideas: [], journal: '' };
    const key = `dimensionspro_myspace_${currentProfile}`;
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : { notes: [], reminders: [], ideas: [], journal: '' };
}

function saveMySpaceData(data) {
    if (!currentProfile) return;
    const key = `dimensionspro_myspace_${currentProfile}`;
    localStorage.setItem(key, JSON.stringify(data));
}

function renderMySpace() {
    renderNotes();
    renderReminders();
    renderIdeas();
    loadJournal();
    checkDueReminders(); // Vérifie les rappels échus
}

// Notes
function renderNotes() {
    const container = document.getElementById('myspace-notes');
    if (!container) return;
    const data = getMySpaceData();
    container.innerHTML = '';

    if (data.notes.length === 0) {
        container.innerHTML = `<p class="text-zinc-500 text-sm italic">Aucune note pour le moment. Cliquez sur "Note rapide".</p>`;
        return;
    }

    data.notes.forEach((note, index) => {
        const div = document.createElement('div');
        div.className = `group bg-zinc-950 border border-zinc-700 hover:border-orange-400/60 rounded-3xl p-5 text-sm cursor-pointer transition-all active:scale-[0.985] shadow-sm hover:shadow-md`;

        div.onclick = (e) => {
            if (!e.target.closest('button')) {
                editNote(index);
            }
        };

        div.innerHTML = `
            <div class="flex justify-between items-start gap-x-3">
                <div class="flex-1 text-sm leading-relaxed pr-2 whitespace-pre-wrap">${note.text}</div>

                <div class="flex flex-col items-end gap-y-1 opacity-60 group-hover:opacity-100 transition-all">
                    <button onclick="event.stopImmediatePropagation(); editNote(${index});" 
                            class="text-orange-400 hover:text-orange-500 p-1">
                        <i class="fa-solid fa-edit"></i>
                    </button>
                    <button onclick="event.stopImmediatePropagation(); deleteNote(${index});" 
                            class="text-red-400 hover:text-red-500 p-1">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>

            <div class="text-[10px] text-zinc-500 mt-3 flex items-center gap-x-2">
                <i class="fa-solid fa-clock text-xs"></i>
                <span>${new Date(note.created).toLocaleDateString('fr-FR')}</span>
            </div>
        `;
        container.appendChild(div);
    });
}

function addQuickNote() {
    showRichTextModal({
        title: "Nouvelle note rapide",
        placeholder: "Écris ta note ici...",
        onSave: (content) => {
            if (!content || !content.trim()) return;
            const data = getMySpaceData();
            data.notes.unshift({ 
                id: Date.now(), 
                text: content, 
                created: new Date().toISOString() 
            });
            saveMySpaceData(data);
            renderNotes();
            showToast("Note ajoutée !");
        }
    });
}

function editNote(index) {
    const data = getMySpaceData();
    const currentNote = data.notes[index];

    showRichTextModal({
        title: "Modifier la note",
        placeholder: "",
        onSave: (content) => {
            if (!content || !content.trim()) return;
            data.notes[index].text = content;
            saveMySpaceData(data);
            renderNotes();
            showToast("Note mise à jour !");
        }
    });

    // Pre-fill the editor after modal is created
    setTimeout(() => {
        const editor = document.getElementById('rich-editor');
        if (editor && currentNote) {
            editor.innerHTML = currentNote.text;
        }
    }, 150);
}

function deleteNote(index) {
    if (!confirm("Supprimer cette note ?")) return;
    const data = getMySpaceData();
    data.notes.splice(index, 1);
    saveMySpaceData(data);
    renderNotes();
}

function clearAllNotes() {
    if (!confirm("Effacer toutes les notes ?")) return;
    const data = getMySpaceData();
    data.notes = [];
    saveMySpaceData(data);
    renderNotes();
}
