/**
 * Categories Page Component (French UI)
 * Handles CRUD operations for menu categories.
 */

import { showToast } from '../utils/toast.js';
import { confirmAction } from '../ui/confirmModal.js';
import { showAlert } from '../ui/alertModal.js';

export function renderCategories() {
    const container = document.createElement('div');
    container.className = 'space-y-6 animate-fade-in pb-20';

    // State
    let categories = JSON.parse(localStorage.getItem('categories')) || [];
    let menuItems = JSON.parse(localStorage.getItem('menu_items')) || [];
    let currentPage = 1;
    const itemsPerPage = 8;
    let searchQuery = '';
    let isEditing = false;
    let currentEditId = null;

    // --- Actions ---

    const saveCategories = () => {
        localStorage.setItem('categories', JSON.stringify(categories));
        renderTable();
    };

    const handleDelete = async (id) => {
        // Integrity Check
        const isUsed = menuItems.some(item => item.categoryId === id);
        if (isUsed) {
            await showAlert({
                title: 'Impossible de supprimer',
                message: 'Cette catégorie est utilisée par un ou plusieurs plats. Veuillez d\'abord supprimer ou modifier ces plats.',
                type: 'error'
            });
            return;
        }

        const confirmed = await confirmAction({
            title: 'Supprimer la catégorie ?',
            message: 'Voulez-vous vraiment supprimer cette catégorie ?',
            confirmText: 'Supprimer',
            cancelText: 'Annuler',
            isDestructive: true
        });

        if (confirmed) {
            categories = categories.filter(c => c.id !== id);
            saveCategories();
            showToast('Catégorie supprimée avec succès.');
        }
    };

    const handleSave = (e) => {
        e.preventDefault();
        const form = document.getElementById('category-form');
        const name = form.name.value.trim();

        if (!name) {
            showToast('Le nom de la catégorie est obligatoire.', 'error');
            return;
        }

        if (isEditing) {
            categories = categories.map(c =>
                c.id === currentEditId ? { ...c, name } : c
            );
            showToast('Catégorie modifiée avec succès.');
        } else {
            const newCategory = {
                id: Date.now().toString(),
                name
            };
            categories.push(newCategory);
            showToast('Catégorie ajoutée avec succès.');
        }

        saveCategories();
        closeModal();
    };

    const openModal = (category = null) => {
        const modal = document.getElementById('category-modal');
        const form = document.getElementById('category-form');
        const modalTitle = document.getElementById('modal-title');
        const submitBtn = document.getElementById('modal-submit-btn');

        modal.classList.remove('hidden');

        if (category) {
            isEditing = true;
            currentEditId = category.id;
            modalTitle.textContent = 'Modifier la Catégorie';
            submitBtn.textContent = 'Enregistrer';
            form.name.value = category.name;
        } else {
            isEditing = false;
            currentEditId = null;
            modalTitle.textContent = 'Ajouter une Catégorie';
            submitBtn.textContent = 'Ajouter';
            form.reset();
        }
    };

    const closeModal = () => {
        document.getElementById('category-modal').classList.add('hidden');
    };

    // --- UI Rendering ---

    container.innerHTML = `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Catégories</h1>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Gérez les catégories de votre menu</p>
            </div>
            <div class="flex flex-wrap gap-3 items-center">
                <div class="relative group">
                    <input type="text" id="cat-search-input" placeholder="Rechercher..." 
                        class="px-4 py-2 pl-10 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none w-64 text-sm transition-shadow group-hover:shadow-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400">
                    <svg class="w-4 h-4 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                </div>

                <button id="add-cat-btn" class="bg-primary hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2 text-sm font-medium">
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
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Nom de la catégorie</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Plats associés</th>
                            <th class="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="cat-table-body" class="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                        <!-- Rows -->
                    </tbody>
                </table>
            </div>
            
            <!-- Pagination -->
            <div class="px-6 py-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/30 dark:bg-gray-800/50">
                <span id="cat-page-info" class="text-sm text-gray-600 dark:text-gray-300 font-medium">Affichage 0 sur 0</span>
                <div class="flex gap-2">
                    <button id="cat-prev-btn" class="px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-white dark:hover:bg-gray-700 hover:shadow-sm disabled:opacity-50 disabled:shadow-none text-sm font-medium text-gray-600 dark:text-gray-300 transition-all">Précédent</button>
                    <button id="cat-next-btn" class="px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-white dark:hover:bg-gray-700 hover:shadow-sm disabled:opacity-50 disabled:shadow-none text-sm font-medium text-gray-600 dark:text-gray-300 transition-all">Suivant</button>
                </div>
            </div>
        </div>

        <!-- Modal -->
        <div id="category-modal" class="fixed inset-0 bg-black/50 hidden flex items-center justify-center z-50 backdrop-blur-sm transition-opacity">
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-8 m-4 animate-scale-in border border-gray-100 dark:border-gray-700">
                <div class="flex justify-between items-center mb-8">
                    <h3 id="modal-title" class="text-2xl font-bold text-gray-900 dark:text-white">Ajouter une Catégorie</h3>
                    <button id="close-cat-modal-btn" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                
                <form id="category-form" class="space-y-6">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Nom *</label>
                        <input type="text" name="name" required class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                    </div>

                    <div class="flex justify-end gap-3 pt-4">
                        <button type="button" id="cat-cancel-btn" class="px-5 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl font-medium transition-colors">Annuler</button>
                        <button type="submit" id="modal-submit-btn" class="px-5 py-2.5 bg-primary hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg shadow-blue-500/30 transition-all">Enregistrer</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    const renderTable = () => {
        const term = searchQuery.toLowerCase();
        const filtered = categories.filter(c => c.name.toLowerCase().includes(term));

        const totalItems = filtered.length;
        const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;

        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        const start = (currentPage - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        const paginated = filtered.slice(start, end);

        const tbody = document.getElementById('cat-table-body');
        tbody.innerHTML = '';

        if (paginated.length === 0) {
            tbody.innerHTML = `<tr><td colspan="3" class="px-6 py-12 text-center text-gray-400 italic">Aucune catégorie trouvée</td></tr>`;
        } else {
            paginated.forEach(cat => {
                const count = menuItems.filter(i => i.categoryId === cat.id).length;

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors';
                tr.innerHTML = `
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-semibold text-gray-900 dark:text-gray-100">${cat.name}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${count > 0 ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}">
                            ${count} plats
                        </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button class="text-gray-400 hover:text-primary dark:hover:text-blue-400 mr-4 transition-colors edit-cat-btn p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20" data-id="${cat.id}" title="Modifier">
                             <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                        </button>
                        <button class="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors delete-cat-btn p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20" data-id="${cat.id}" title="Supprimer">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        document.getElementById('cat-page-info').textContent = `Affichage ${paginated.length > 0 ? start + 1 : 0} à ${Math.min(end, totalItems)} sur ${totalItems}`;
        document.getElementById('cat-prev-btn').disabled = currentPage === 1;
        document.getElementById('cat-next-btn').disabled = currentPage === totalPages;

        container.querySelectorAll('.edit-cat-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const cat = categories.find(c => c.id === btn.dataset.id);
                if (cat) openModal(cat);
            });
        });

        container.querySelectorAll('.delete-cat-btn').forEach(btn => {
            btn.addEventListener('click', () => handleDelete(btn.dataset.id));
        });
    };

    // Wiring
    setTimeout(() => {
        document.getElementById('add-cat-btn').addEventListener('click', () => openModal());
        document.getElementById('close-cat-modal-btn').addEventListener('click', closeModal);
        document.getElementById('cat-cancel-btn').addEventListener('click', closeModal);
        document.getElementById('category-form').addEventListener('submit', handleSave);

        document.getElementById('cat-search-input').addEventListener('input', (e) => {
            searchQuery = e.target.value;
            currentPage = 1;
            renderTable();
        });

        document.getElementById('cat-prev-btn').addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderTable();
            }
        });

        document.getElementById('cat-next-btn').addEventListener('click', () => {
            const term = searchQuery.toLowerCase();
            const filtered = categories.filter(c => c.name.toLowerCase().includes(term));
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
