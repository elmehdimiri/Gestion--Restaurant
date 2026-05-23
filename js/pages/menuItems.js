/**
 * Menu Items Page Component (French UI)
 * Handles CRUD operations for menu items.
 */

import { exportToCSV } from '../utils/export.js';
import { showToast } from '../utils/toast.js';
import { confirmAction } from '../ui/confirmModal.js';
import { showAlert } from '../ui/alertModal.js';

export function renderMenuItems() {
    const container = document.createElement('div');
    container.className = 'space-y-6 animate-fade-in pb-20';

    // State
    let items = JSON.parse(localStorage.getItem('menu_items')) || [];
    let categories = JSON.parse(localStorage.getItem('categories')) || [];
    let currentPage = 1;
    const itemsPerPage = 8;
    let searchQuery = '';
    let isEditing = false;
    let currentEditId = null;

    // --- Actions ---

    const saveItems = () => {
        localStorage.setItem('menu_items', JSON.stringify(items));
        renderTable();
    };

    const handleDelete = async (id) => {
        const confirmed = await confirmAction({
            title: 'Supprimer le plat ?',
            message: 'Voulez-vous vraiment supprimer cet article du menu ?',
            confirmText: 'Supprimer',
            cancelText: 'Annuler',
            isDestructive: true
        });

        if (confirmed) {
            items = items.filter(i => i.id !== id);
            saveItems();
            showToast('Article supprimé avec succès.');
        }
    };

    const handleSave = (e) => {
        e.preventDefault();
        const form = document.getElementById('item-form');
        const name = form.name.value.trim();
        const categoryId = form.categoryId.value;
        const price = parseFloat(form.price.value);
        const description = form.description.value.trim();

        if (!name || isNaN(price) || !categoryId) {
            showToast('Veuillez remplir tous les champs obligatoires.', 'error');
            return;
        }

        if (isEditing) {
            items = items.map(i =>
                i.id === currentEditId ? { ...i, name, categoryId, price, description } : i
            );
            showToast('Article modifié avec succès.');
        } else {
            const newItem = {
                id: Date.now().toString(),
                name,
                categoryId,
                price,
                description
            };
            items.push(newItem);
            showToast('Article ajouté avec succès.');
        }

        saveItems();
        closeModal();
    };

    const handleExportCSV = () => {
        const headers = [
            { label: 'Nom', key: 'name' },
            { label: 'Catégorie', key: 'categoryName' }, // We need to map this
            { label: 'Prix', key: 'price' },
            { label: 'Description', key: 'description' }
        ];

        const rows = items.map(i => {
            const cat = categories.find(c => c.id === i.categoryId);
            return {
                ...i,
                categoryName: cat ? cat.name : 'Inconnue'
            };
        });

        exportToCSV('menu_items.csv', rows, headers);
    };


    const openModal = async (item = null) => {
        if (categories.length === 0) {
            await showAlert({
                title: 'Aucune catégorie',
                message: "Veuillez d'abord créer des catégories avant d'ajouter des plats.",
                type: 'warning'
            });
            return;
        }

        const modal = document.getElementById('item-modal');
        const form = document.getElementById('item-form');
        const modalTitle = document.getElementById('modal-title');
        const submitBtn = document.getElementById('modal-submit-btn');
        const catSelect = document.getElementById('item-category');

        // Populate categories
        catSelect.innerHTML = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

        modal.classList.remove('hidden');

        if (item) {
            isEditing = true;
            currentEditId = item.id;
            modalTitle.textContent = 'Modifier le Plat';
            submitBtn.textContent = 'Enregistrer';
            form.name.value = item.name;
            form.price.value = item.price;
            form.categoryId.value = item.categoryId;
            form.description.value = item.description || '';
        } else {
            isEditing = false;
            currentEditId = null;
            modalTitle.textContent = 'Ajouter un Plat';
            submitBtn.textContent = 'Ajouter';
            form.reset();
        }
    };

    const closeModal = () => {
        document.getElementById('item-modal').classList.add('hidden');
    };

    // --- UI Rendering ---

    container.innerHTML = `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Menu</h1>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Gérez vos plats et articles</p>
            </div>
            <div class="flex flex-wrap gap-3 items-center">
                 <button id="export-btn" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center gap-2 text-sm font-medium">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    Exporter CSV
                </button>

                <div class="relative group">
                    <input type="text" id="search-input" placeholder="Rechercher..." 
                        class="px-4 py-2 pl-10 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none w-64 text-sm transition-shadow group-hover:shadow-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400">
                    <svg class="w-4 h-4 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                </div>

                <button id="add-item-btn" class="bg-primary hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2 text-sm font-medium">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                    Ajouter
                </button>
            </div>
        </div>

        <!-- Table Container -->
        <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-100 dark:divide-gray-700">
                    <thead class="bg-gray-50/50 dark:bg-gray-700/50">
                        <tr>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Plat</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Catégorie</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Prix</th>
                            <th class="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="table-body" class="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                        <!-- Rows -->
                    </tbody>
                </table>
            </div>
            
            <!-- Pagination -->
            <div class="px-6 py-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/30 dark:bg-gray-800/50">
                <span id="page-info" class="text-sm text-gray-600 dark:text-gray-300 font-medium">Affichage 0 sur 0</span>
                <div class="flex gap-2">
                    <button id="prev-btn" class="px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-white dark:hover:bg-gray-700 hover:shadow-sm disabled:opacity-50 disabled:shadow-none text-sm font-medium text-gray-600 dark:text-gray-300 transition-all">Précédent</button>
                    <button id="next-btn" class="px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-white dark:hover:bg-gray-700 hover:shadow-sm disabled:opacity-50 disabled:shadow-none text-sm font-medium text-gray-600 dark:text-gray-300 transition-all">Suivant</button>
                </div>
            </div>
        </div>

        <!-- Modal -->
        <div id="item-modal" class="fixed inset-0 bg-black/50 hidden flex items-center justify-center z-50 backdrop-blur-sm transition-opacity">
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-8 m-4 animate-scale-in border border-gray-100 dark:border-gray-700">
                <div class="flex justify-between items-center mb-8">
                    <h3 id="modal-title" class="text-2xl font-bold text-gray-900 dark:text-white">Ajouter un Plat</h3>
                    <button id="close-modal-btn" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                
                <form id="item-form" class="space-y-6">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Nom du prix *</label>
                        <input type="text" name="name" required class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Catégorie *</label>
                        <div class="relative">
                            <select name="categoryId" id="item-category" required class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white cursor-pointer"></select>
                            <div class="absolute right-4 top-3.5 pointer-events-none text-gray-500">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Prix (DH) *</label>
                        <input type="number" name="price" step="0.01" required class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                    </div>

                    <div>
                        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Description</label>
                        <textarea name="description" rows="3" class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"></textarea>
                    </div>

                    <div class="flex justify-end gap-3 pt-4">
                        <button type="button" id="cancel-btn" class="px-5 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl font-medium transition-colors">Annuler</button>
                        <button type="submit" id="modal-submit-btn" class="px-5 py-2.5 bg-primary hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg shadow-blue-500/30 transition-all">Enregistrer</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    const renderTable = () => {
        const term = searchQuery.toLowerCase();
        const filtered = items.filter(i =>
            i.name.toLowerCase().includes(term) ||
            (i.description && i.description.toLowerCase().includes(term))
        );

        const totalItems = filtered.length;
        const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;

        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        const start = (currentPage - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        const paginated = filtered.slice(start, end);

        const tbody = document.getElementById('table-body');
        tbody.innerHTML = '';

        if (paginated.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="px-6 py-12 text-center text-gray-400 italic">Aucun plat trouvé</td></tr>`;
        } else {
            paginated.forEach(item => {
                const category = categories.find(c => c.id === item.categoryId);
                const categoryName = category ? category.name : '<span class="text-red-400 text-xs">Catégorie supprimée</span>';

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors';
                tr.innerHTML = `
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-semibold text-gray-900 dark:text-gray-100">${item.name}</div>
                        ${item.description ? `<div class="text-xs text-gray-400 mt-0.5 truncate max-w-xs">${item.description}</div>` : ''}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800">
                            ${categoryName}
                        </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-bold text-gray-900 dark:text-gray-100 font-mono">${item.price.toFixed(2)} <span class="text-gray-400 font-normal text-xs">DH</span></div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button class="text-gray-400 hover:text-primary dark:hover:text-blue-400 mr-4 transition-colors edit-btn p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20" data-id="${item.id}" title="Modifier">
                             <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                        </button>
                        <button class="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors delete-btn p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20" data-id="${item.id}" title="Supprimer">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        document.getElementById('page-info').textContent = `Affichage ${paginated.length > 0 ? start + 1 : 0} à ${Math.min(end, totalItems)} sur ${totalItems}`;
        document.getElementById('prev-btn').disabled = currentPage === 1;
        document.getElementById('next-btn').disabled = currentPage === totalPages;

        container.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = items.find(i => i.id === btn.dataset.id);
                if (item) openModal(item);
            });
        });

        container.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => handleDelete(btn.dataset.id));
        });
    };

    // Wiring
    setTimeout(() => {
        document.getElementById('add-item-btn').addEventListener('click', () => openModal());
        document.getElementById('export-btn').addEventListener('click', handleExportCSV);
        document.getElementById('close-modal-btn').addEventListener('click', closeModal);
        document.getElementById('cancel-btn').addEventListener('click', closeModal);
        document.getElementById('item-form').addEventListener('submit', handleSave);

        document.getElementById('search-input').addEventListener('input', (e) => {
            searchQuery = e.target.value;
            currentPage = 1;
            renderTable();
        });

        document.getElementById('prev-btn').addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderTable();
            }
        });

        document.getElementById('next-btn').addEventListener('click', () => {
            const term = searchQuery.toLowerCase();
            const filtered = items.filter(i => i.name.toLowerCase().includes(term));
            const total = Math.ceil(filtered.length / itemsPerPage);
            if (currentPage < total) {
                currentPage++;
                renderTable();
            }
        });

        renderTable();
    }, 0);

    return container;
}
