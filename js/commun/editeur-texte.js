// ==================== RICH TEXT MODAL (pour notes & idées) ====================
function showRichTextModal({ title, placeholder, onSave }) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/90 z-[99999] flex items-center justify-center p-4';

    modal.innerHTML = `
        <div class="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <!-- Header -->
            <div class="px-6 py-4 border-b border-zinc-700 flex items-center justify-between">
                <h3 class="text-xl font-bold">${title}</h3>
                <button onclick="this.closest('.fixed').remove()" class="text-zinc-400 hover:text-white text-2xl">×</button>
            </div>

            <!-- Toolbar -->
            <div class="px-6 py-3 border-b border-zinc-700 bg-zinc-950 flex items-center gap-x-2 flex-wrap">
                <button onclick="formatText('bold')" class="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-sm font-bold">B</button>
                <button onclick="formatText('italic')" class="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-sm italic">I</button>

                <div class="w-px h-6 bg-zinc-700 mx-1"></div>

                <select onchange="formatText('fontSize', this.value)" class="bg-zinc-800 border border-zinc-600 rounded-xl px-3 py-1.5 text-sm">
                    <option value="12px">Petit</option>
                    <option value="14px" selected>Normal</option>
                    <option value="16px">Moyen</option>
                    <option value="18px">Grand</option>
                    <option value="22px">Très grand</option>
                </select>

                <input type="color" id="text-color" value="#f4f4f5" 
                       onchange="formatText('color', this.value)"
                       class="w-9 h-9 p-0.5 bg-zinc-800 border border-zinc-600 rounded-xl cursor-pointer">

                <div class="flex-1"></div>
                <span class="text-xs text-zinc-500">Formatage basique</span>
            </div>

            <!-- Editable Area -->
            <div class="p-6">
                <div id="rich-editor" contenteditable="true" 
                     class="min-h-[220px] max-h-[400px] overflow-auto bg-zinc-950 border border-zinc-700 rounded-2xl p-5 text-lg focus:outline-none focus:border-orange-500"
                     style="color: #f4f4f5; font-size: 15px; line-height: 1.6;"
                     placeholder="${placeholder}"></div>
            </div>

            <!-- Footer -->
            <div class="px-6 py-4 border-t border-zinc-700 bg-zinc-950 flex justify-end gap-x-3">
                <button onclick="this.closest('.fixed').remove()" 
                        class="px-6 py-2.5 bg-zinc-700 hover:bg-zinc-600 rounded-2xl">Annuler</button>
                <button onclick="saveRichTextContent(this, ${onSave ? 'true' : 'false'})" 
                        class="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-2xl">
                    Enregistrer
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Focus editor
    setTimeout(() => {
        const editor = modal.querySelector('#rich-editor');
        if (editor) editor.focus();
    }, 100);

    // Store onSave callback
    modal._onSave = onSave;
}

// Helper for formatting
window.formatText = function(command, value) {
    const editor = document.getElementById('rich-editor');
    if (!editor) return;
    editor.focus();

    if (command === 'fontSize') {
        document.execCommand('fontSize', false, '7'); // hack for custom size
        // Apply inline style instead for better control
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const span = document.createElement('span');
            span.style.fontSize = value;
            range.surroundContents(span);
        }
    } else if (command === 'color') {
        document.execCommand('foreColor', false, value);
    } else {
        document.execCommand(command, false, null);
    }
};

window.saveRichTextContent = function(btn, hasCallback) {
    const modal = btn.closest('.fixed');
    const editor = modal.querySelector('#rich-editor');
    if (!editor || !modal._onSave) {
        modal.remove();
        return;
    }

    const content = editor.innerHTML.trim();
    modal._onSave(content);
    modal.remove();
};
