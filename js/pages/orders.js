/**
 * Orders Page Component (French UI)
 * Handles Order creation, Status management, Export, Advanced Filtering, and Promotions.
 */

import { exportToCSV } from '../utils/export.js';
import { showToast } from '../utils/toast.js';
import { confirmAction } from '../ui/confirmModal.js';
import { showAlert } from '../ui/alertModal.js';

export function renderOrders() {
    const container = document.createElement('div');
    container.className = 'space-y-6 animate-fade-in pb-20';

    // --- State ---
    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    let clients = JSON.parse(localStorage.getItem('clients')) || [];
    let menuItems = JSON.parse(localStorage.getItem('menu_items')) || [];

    // Filter & Sort State
    let state = {
        searchQuery: '',
        statusFilter: 'All',
        clientFilter: 'All',
        dateFrom: '',
        dateTo: '',
        sortOption: 'date-desc',
        currentPage: 1,
        itemsPerPage: 10
    };

    // Cart & Discount State
    let cart = [];
    let currentDiscount = null; // { code, type: 'PERCENT'|'FIXED', value: number }
    let currentStatusOrderId = null;

    // --- Discount Logic ---

    const AVAILABLE_COUPONS = {
        'WELCOME10': { type: 'PERCENT', value: 10 },
        'PROMO20DH': { type: 'FIXED', value: 20 } // Optional example
    };

    const applyCoupon = () => {
        const input = document.getElementById('coupon-input');
        const code = input.value.trim().toUpperCase();

        if (!code) {
            currentDiscount = null;
            updateCartTotals();
            return;
        }

        if (AVAILABLE_COUPONS[code]) {
            currentDiscount = {
                code,
                ...AVAILABLE_COUPONS[code]
            };
            showToast(`Code ${code} appliqué !`, 'success');
            updateCartTotals();
        } else {
            showToast('Code promo invalide.', 'error');
            currentDiscount = null;
            updateCartTotals();
        }
    };

    const calculateTotals = () => {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        let discountAmount = 0;

        if (currentDiscount) {
            if (currentDiscount.type === 'PERCENT') {
                discountAmount = subtotal * (currentDiscount.value / 100);
            } else if (currentDiscount.type === 'FIXED') {
                discountAmount = Math.min(currentDiscount.value, subtotal);
            }
        }

        const total = Math.max(0, subtotal - discountAmount);
        return { subtotal, discountAmount, total };
    };

    // --- Actions ---

    const saveOrders = () => {
        localStorage.setItem('orders', JSON.stringify(orders));
        renderTable();
    };

    const handleDelete = async (id) => {
        const confirmed = await confirmAction({
            title: 'Supprimer la commande ?',
            message: 'Voulez-vous vraiment supprimer cette commande ? Cette action est irréversible.',
            confirmText: 'Supprimer',
            cancelText: 'Annuler',
            isDestructive: true
        });

        if (confirmed) {
            orders = orders.filter(o => o.id !== id);
            saveOrders();
            showToast('Commande supprimée avec succès.');
        }
    };

    const handleCreateOrder = () => {
        const clientSelect = document.getElementById('order-client-select');
        const clientId = clientSelect.value;
        const client = clients.find(c => c.id === clientId);

        if (!clientId || cart.length === 0) {
            showToast('Veuillez sélectionner un client et ajouter des articles.', 'error');
            return;
        }

        const { subtotal, discountAmount, total } = calculateTotals();

        const newOrder = {
            id: Date.now().toString(),
            clientId,
            clientName: client ? client.fullName : 'Inconnu',
            items: [...cart],

            // Financials
            total, // The final amount to pay (for backward compat)
            totalBeforeDiscount: subtotal,
            discountAmount,
            discountCode: currentDiscount ? currentDiscount.code : null,
            discountType: currentDiscount ? currentDiscount.type : null,
            discountValue: currentDiscount ? currentDiscount.value : null,

            status: 'Pending',
            createdAt: new Date().toISOString()
        };

        orders.push(newOrder);
        saveOrders();
        showToast('Commande enregistrée avec succès.');
        closeCreateModal();
        resetFilters();
    };

    const handleStatusUpdate = async () => {
        const statusSelect = document.getElementById('update-status-select');
        const newStatus = statusSelect.value;
        if (currentStatusOrderId) {
            const confirmed = await confirmAction({
                title: 'Changer le statut ?',
                message: `Voulez-vous passer le statut à "${getStatusTranslate(newStatus)}" ?`,
                confirmText: 'Confirmer',
                cancelText: 'Annuler'
            });

            if (confirmed) {
                orders = orders.map(o => o.id === currentStatusOrderId ? { ...o, status: newStatus } : o);
                saveOrders();
                showToast('Statut mis à jour.');
                closeStatusModal();
            }
        }
    };

    const handleExportCSV = () => {
        const filtered = getFilteredAndSortedOrders();
        const headers = [
            { label: 'ID', key: 'id' },
            { label: 'Client', key: 'clientName' },
            { label: 'Total (DH)', key: 'total' },
            { label: 'Code Promo', key: 'discountCode' },
            { label: 'Statut', key: 'status' },
            { label: 'Date', key: 'dateFormatted' }
        ];

        const rows = filtered.map(o => ({
            ...o,
            discountCode: o.discountCode || '-',
            dateFormatted: new Date(o.createdAt).toLocaleString()
        }));

        exportToCSV('commandes.csv', rows, headers);
    };

    const getFilteredAndSortedOrders = () => {
        let result = orders;
        if (state.searchQuery) result = result.filter(o => o.id.includes(state.searchQuery));
        if (state.statusFilter !== 'All') result = result.filter(o => o.status === state.statusFilter);
        if (state.clientFilter !== 'All') result = result.filter(o => o.clientId === state.clientFilter);
        if (state.dateFrom) {
            const fromDate = new Date(state.dateFrom);
            fromDate.setHours(0, 0, 0, 0);
            result = result.filter(o => new Date(o.createdAt) >= fromDate);
        }
        if (state.dateTo) {
            const toDate = new Date(state.dateTo);
            toDate.setHours(23, 59, 59, 999);
            result = result.filter(o => new Date(o.createdAt) <= toDate);
        }

        result.sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            const totalA = parseFloat(a.total);
            const totalB = parseFloat(b.total);
            switch (state.sortOption) {
                case 'date-asc': return dateA - dateB;
                case 'total-desc': return totalB - totalA;
                case 'total-asc': return totalA - totalB;
                case 'date-desc': default: return dateB - dateA;
            }
        });
        return result;
    };

    const resetFilters = () => {
        state = { ...state, searchQuery: '', statusFilter: 'All', clientFilter: 'All', dateFrom: '', dateTo: '', sortOption: 'date-desc', currentPage: 1 };
        document.getElementById('search-input').value = '';
        document.getElementById('status-filter').value = 'All';
        document.getElementById('client-filter').value = 'All';
        document.getElementById('date-from').value = '';
        document.getElementById('date-to').value = '';
        document.getElementById('sort-select').value = 'date-desc';
        renderTable();
    };

    // --- Cart Logic ---

    const addToCart = () => {
        const itemSelect = document.getElementById('order-item-select');
        const qtyInput = document.getElementById('order-item-qty');
        const itemId = itemSelect.value;
        const qty = parseInt(qtyInput.value);
        const item = menuItems.find(i => i.id === itemId);

        if (!itemId || qty < 1) return;

        const existingItem = cart.find(i => i.menuItemId === itemId);
        if (existingItem) {
            existingItem.qty += qty;
        } else {
            cart.push({ menuItemId: item.id, name: item.name, price: parseFloat(item.price), qty });
        }
        renderCart();
        updateCartTotals();
        qtyInput.value = 1;
    };

    const removeCartItem = (index) => {
        cart.splice(index, 1);
        renderCart();
        updateCartTotals();
    };

    const renderCart = () => {
        const tbody = document.getElementById('cart-table-body');
        tbody.innerHTML = '';
        cart.forEach((item, index) => {
            tbody.innerHTML += `
                <tr>
                    <td class="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">${item.name}</td>
                    <td class="px-4 py-2 text-sm text-center text-gray-700 dark:text-gray-300">${item.qty}</td>
                    <td class="px-4 py-2 text-sm text-right font-mono text-gray-700 dark:text-gray-300">${(item.price * item.qty).toFixed(2)} DH</td>
                    <td class="px-4 py-2 text-center"><button class="text-gray-400 hover:text-red-500 remove-cart-item" data-index="${index}">x</button></td>
                </tr>
            `;
        });
        tbody.querySelectorAll('.remove-cart-item').forEach(btn =>
            btn.addEventListener('click', () => removeCartItem(parseInt(btn.dataset.index)))
        );
    };

    const updateCartTotals = () => {
        const { subtotal, discountAmount, total } = calculateTotals();

        // Update UI
        const subtotalEl = document.getElementById('cart-subtotal');
        const discountEl = document.getElementById('cart-discount');
        const discountRow = document.getElementById('cart-discount-row');
        const totalEl = document.getElementById('cart-total');

        if (subtotalEl) subtotalEl.textContent = `${subtotal.toFixed(2)} DH`;

        if (discountAmount > 0) {
            discountRow.classList.remove('hidden');
            discountEl.textContent = `-${discountAmount.toFixed(2)} DH`;
            // Add warning or success styling if needed, but basic text is fine.
        } else {
            discountRow.classList.add('hidden');
        }

        if (totalEl) totalEl.textContent = `${total.toFixed(2)} DH`;
    }


    // --- Modals ---

    const openCreateModal = async () => {
        if (clients.length === 0 || menuItems.length === 0) {
            await showAlert({ title: 'Données manquantes', message: "Veuillez d'abord ajouter des clients et des plats.", type: 'warning' });
            return;
        }
        cart = [];
        currentDiscount = null;
        renderCart();
        updateCartTotals();

        const modal = document.getElementById('create-order-modal');
        document.getElementById('coupon-input').value = ''; // Reset coupon
        document.getElementById('order-client-select').innerHTML = clients.map(c => `<option value="${c.id}">${c.fullName}</option>`).join('');
        document.getElementById('order-item-select').innerHTML = menuItems.map(i => `<option value="${i.id}">${i.name} - ${i.price.toFixed(2)} DH</option>`).join('');
        modal.classList.remove('hidden');
    };
    const closeCreateModal = () => document.getElementById('create-order-modal').classList.add('hidden');

    const openStatusModal = (order) => {
        currentStatusOrderId = order.id;
        document.getElementById('update-status-select').value = order.status;
        document.getElementById('status-modal').classList.remove('hidden');
    };
    const closeStatusModal = () => document.getElementById('status-modal').classList.add('hidden');

    // --- UI Rendering ---

    const getStatusBadge = (status) => {
        const colors = {
            'Pending': 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-900',
            'Paid': 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-900',
            'Delivered': 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-900',
            'Cancelled': 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-900'
        };
        const labels = { 'Pending': 'En attente', 'Paid': 'Payée', 'Delivered': 'Livrée', 'Cancelled': 'Annulée' };
        return `<span class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${colors[status] || 'bg-gray-100'}">${labels[status] || status}</span>`;
    };

    const getStatusTranslate = (status) => ({ 'Pending': 'En attente', 'Paid': 'Payée', 'Delivered': 'Livrée', 'Cancelled': 'Annulée' }[status] || status);

    container.innerHTML = `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Commandes</h1>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Gestion et suivi des commandes</p>
            </div>
            <div class="flex gap-3">
                <button id="export-csv-btn" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-2 text-sm font-medium">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    Exporter
                </button>
                <button id="create-order-btn" class="bg-primary hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-2 text-sm font-medium">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                    Ajouter
                </button>
            </div>
        </div>

        <!-- Filters Section -->
        <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <!-- Search -->
                <div>
                     <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Recherche</label>
                     <div class="relative">
                        <input type="text" id="search-input" placeholder="ID de commande..." class="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none">
                        <svg class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </div>
                </div>

                <!-- Client -->
                 <div>
                     <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Client</label>
                     <select id="client-filter" class="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none cursor-pointer">
                        <option value="All">Tous les clients</option>
                        ${clients.map(c => `<option value="${c.id}">${c.fullName}</option>`).join('')}
                     </select>
                </div>

                <!-- Status -->
                 <div>
                     <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Statut</label>
                     <select id="status-filter" class="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none cursor-pointer">
                        <option value="All">Tous les statuts</option>
                        <option value="Pending">En attente</option>
                        <option value="Paid">Payée</option>
                        <option value="Delivered">Livrée</option>
                        <option value="Cancelled">Annulée</option>
                     </select>
                </div>

                <!-- Sort -->
                 <div>
                     <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Trier par</label>
                     <select id="sort-select" class="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none cursor-pointer">
                        <option value="date-desc">Date (Récent)</option>
                        <option value="date-asc">Date (Ancien)</option>
                        <option value="total-desc">Total (Décroissant)</option>
                        <option value="total-asc">Total (Croissant)</option>
                     </select>
                </div>

                <!-- Date From -->
                 <div>
                     <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Du</label>
                     <input type="date" id="date-from" class="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none">
                </div>

                <!-- Date To -->
                 <div>
                     <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Au</label>
                     <input type="date" id="date-to" class="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none">
                </div>

                <!-- Reset -->
                <div class="flex items-end lg:col-span-2 justify-end">
                    <button id="reset-filters-btn" class="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-medium px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex items-center gap-1">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        Réinitialiser filtres
                    </button>
                </div>
            </div>
        </div>

        <!-- Table Container -->
        <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-100 dark:divide-gray-700">
                    <thead class="bg-gray-50/50 dark:bg-gray-700/50">
                        <tr>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Commande</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Client</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Statut</th>
                            <th class="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="orders-table-body" class="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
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

        <!-- Create Order Modal -->
        <div id="create-order-modal" class="fixed inset-0 bg-black/50 hidden flex items-center justify-center z-50 backdrop-blur-sm transition-opacity px-4">
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl p-8 m-4 max-h-[90vh] overflow-y-auto animate-scale-in border border-gray-100 dark:border-gray-700">
                <div class="flex justify-between items-center mb-8">
                    <h3 class="text-2xl font-bold text-gray-900 dark:text-white">Nouvelle Commande</h3>
                    <button id="close-create-modal" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                
                <div class="mb-8">
                    <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Client</label>
                    <div class="relative">
                        <select id="order-client-select" class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none cursor-pointer"></select>
                    </div>
                </div>

                <div class="border-t border-gray-100 dark:border-gray-700 pt-6 mb-6">
                    <h4 class="font-bold text-gray-800 dark:text-gray-200 mb-4">Ajouter des articles</h4>
                    <div class="flex flex-col sm:flex-row gap-4 items-end">
                        <div class="flex-1 w-full">
                            <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Plat</label>
                            <div class="relative">
                                <select id="order-item-select" class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none cursor-pointer"></select>
                            </div>
                        </div>
                        <div class="w-full sm:w-24">
                            <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Qté</label>
                            <input type="number" id="order-item-qty" value="1" min="1" class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none text-center">
                        </div>
                        <button id="add-to-cart-btn" class="bg-gray-800 hover:bg-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600 text-white px-5 py-3 rounded-xl font-medium w-full sm:w-auto mt-2 sm:mt-0">Ajouter</button>
                    </div>
                </div>

                <div class="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 mb-4 border border-gray-100 dark:border-gray-700">
                    <table class="w-full">
                        <tbody id="cart-table-body"></tbody>
                    </table>
                </div>

                <!-- Discount Section -->
                <div class="flex items-center gap-2 mb-6">
                    <input type="text" id="coupon-input" placeholder="Code promo (ex: WELCOME10)" class="uppercase flex-1 px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none">
                    <button id="apply-coupon-btn" class="px-4 py-2 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-white rounded-lg font-medium transition-colors">Appliquer</button>
                </div>

                <!-- Totals -->
                <div class="text-right space-y-2 mb-8 border-t border-gray-100 dark:border-gray-700 pt-4">
                     <div class="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                        <span>Sous-total</span>
                        <span id="cart-subtotal">0.00 DH</span>
                    </div>
                     <div id="cart-discount-row" class="hidden flex justify-between text-sm text-green-600 dark:text-green-400 font-medium">
                        <span>Remise</span>
                        <span id="cart-discount">-0.00 DH</span>
                    </div>
                    <div class="flex justify-between text-xl font-bold text-gray-900 dark:text-white">
                        <span>Total à payer</span>
                        <span id="cart-total" class="text-primary">0.00 DH</span>
                    </div>
                </div>

                <div class="flex justify-end gap-3">
                    <button id="cancel-create-btn" class="px-5 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl font-medium">Annuler</button>
                    <button id="save-order-btn" class="px-5 py-2.5 bg-primary hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg transition-all">Enregistrer</button>
                </div>
            </div>
        </div>

        <!-- Status Modal -->
        <div id="status-modal" class="fixed inset-0 bg-black/50 hidden flex items-center justify-center z-50 backdrop-blur-sm transition-opacity px-4">
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-8 m-4 animate-scale-in border border-gray-100 dark:border-gray-700">
                 <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-6">Modifier le Statut</h3>
                 <div class="relative mb-8">
                    <select id="update-status-select" class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none cursor-pointer">
                        <option value="Pending">En attente</option>
                        <option value="Paid">Payée</option>
                        <option value="Delivered">Livrée</option>
                        <option value="Cancelled">Annulée</option>
                    </select>
                 </div>
                 <div class="flex justify-end gap-3">
                    <button id="cancel-status-btn" class="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg font-medium">Annuler</button>
                    <button id="save-status-btn" class="px-4 py-2 bg-primary hover:bg-blue-700 text-white rounded-lg font-medium shadow transition-all">Enregistrer</button>
                </div>
            </div>
        </div>
    `;

    // ... Table Rendering Logic from previous step (no changes needed for table logic itself) ...
    const renderTable = () => {
        const filtered = getFilteredAndSortedOrders();
        const totalItems = filtered.length;
        const totalPages = Math.ceil(totalItems / state.itemsPerPage) || 1;

        if (state.currentPage > totalPages) state.currentPage = totalPages;
        if (state.currentPage < 1) state.currentPage = 1;

        const start = (state.currentPage - 1) * state.itemsPerPage;
        const end = start + state.itemsPerPage;
        const paginated = filtered.slice(start, end);

        const tbody = document.getElementById('orders-table-body');
        tbody.innerHTML = '';

        if (paginated.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="px-6 py-12 text-center text-gray-400 italic">Aucune commande trouvée</td></tr>`;
        } else {
            paginated.forEach(order => {
                const dateStr = new Date(order.createdAt).toLocaleDateString() + ' ' + new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors group';
                tr.innerHTML = `
                     <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-xs font-mono text-gray-500 dark:text-gray-400">#${order.id.slice(-6)}</div>
                         ${order.discountCode ? `<div class="mt-1"><span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">Promo: ${order.discountCode}</span></div>` : ''}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-semibold text-gray-900 dark:text-gray-100">${order.clientName}</div>
                        <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">${order.items.length} articles</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        ${dateStr}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-800 dark:text-gray-200 font-mono">
                        ${parseFloat(order.total).toFixed(2)} <span class="text-xs font-normal text-gray-400">DH</span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        ${getStatusBadge(order.status)}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 mr-3 view-details-btn font-medium transition-colors" data-id="${order.id}">Détails</button>
                        <button class="text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300 mr-3 edit-status-btn font-medium transition-colors" data-id="${order.id}">Statut</button>
                        <button class="text-gray-400 hover:text-red-600 dark:hover:text-red-400 delete-order-btn transition-colors" data-id="${order.id}" title="Supprimer">
                             <svg class="inline w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        document.getElementById('page-info').textContent = `Affichage ${paginated.length > 0 ? start + 1 : 0} à ${Math.min(end, totalItems)} sur ${totalItems}`;
        document.getElementById('prev-btn').disabled = state.currentPage === 1;
        document.getElementById('next-btn').disabled = state.currentPage === totalPages;

        document.querySelectorAll('.view-details-btn').forEach(btn => btn.addEventListener('click', () => window.location.hash = `#order-details?id=${btn.dataset.id}`));
        document.querySelectorAll('.edit-status-btn').forEach(btn => btn.addEventListener('click', () => {
            const order = orders.find(o => o.id === btn.dataset.id);
            if (order) openStatusModal(order);
        }));
        document.querySelectorAll('.delete-order-btn').forEach(btn => btn.addEventListener('click', () => handleDelete(btn.dataset.id)));
    };

    // Wiring
    setTimeout(() => {
        document.getElementById('create-order-btn').addEventListener('click', openCreateModal);
        document.getElementById('export-csv-btn').addEventListener('click', handleExportCSV);
        document.getElementById('search-input').addEventListener('input', (e) => { state.searchQuery = e.target.value; state.currentPage = 1; renderTable(); });
        document.getElementById('status-filter').addEventListener('change', (e) => { state.statusFilter = e.target.value; state.currentPage = 1; renderTable(); });
        document.getElementById('client-filter').addEventListener('change', (e) => { state.clientFilter = e.target.value; state.currentPage = 1; renderTable(); });
        document.getElementById('date-from').addEventListener('change', (e) => { state.dateFrom = e.target.value; state.currentPage = 1; renderTable(); });
        document.getElementById('date-to').addEventListener('change', (e) => { state.dateTo = e.target.value; state.currentPage = 1; renderTable(); });
        document.getElementById('sort-select').addEventListener('change', (e) => { state.sortOption = e.target.value; renderTable(); });
        document.getElementById('reset-filters-btn').addEventListener('click', resetFilters);
        document.getElementById('prev-btn').addEventListener('click', () => { if (state.currentPage > 1) { state.currentPage--; renderTable(); } });
        document.getElementById('next-btn').addEventListener('click', () => {
            const filtered = getFilteredAndSortedOrders();
            const total = Math.ceil(filtered.length / state.itemsPerPage);
            if (state.currentPage < total) { state.currentPage++; renderTable(); }
        });
        document.getElementById('close-create-modal').addEventListener('click', closeCreateModal);
        document.getElementById('cancel-create-btn').addEventListener('click', closeCreateModal);
        document.getElementById('add-to-cart-btn').addEventListener('click', addToCart);
        document.getElementById('save-order-btn').addEventListener('click', handleCreateOrder);
        document.getElementById('cancel-status-btn').addEventListener('click', closeStatusModal);
        document.getElementById('save-status-btn').addEventListener('click', handleStatusUpdate);

        // Coupon Listener
        document.getElementById('apply-coupon-btn').addEventListener('click', applyCoupon);

        renderTable();
    }, 0);

    return container;
}
