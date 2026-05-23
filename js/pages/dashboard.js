/**
 * Dashboard Page Component
 * Renders KPIs and Charts with a modern, professional look.
 */

import { resetData } from '../api.js';
import { showToast } from '../utils/toast.js';
import { confirmAction } from '../ui/confirmModal.js';

export function renderDashboard() {
    const container = document.createElement('div');
    container.className = 'space-y-8 animate-fade-in pb-20';

    // --- Action Handlers ---

    const handleReset = async () => {
        const confirmed = await confirmAction({
            title: 'Réinitialiser les données ?',
            message: 'Attention : Toutes vos données actuelles (commandes, clients, menu) seront effacées et remplacées par les données de démonstration. Cette action est irréversible.',
            confirmText: 'Réinitialiser',
            cancelText: 'Annuler',
            isDestructive: true
        });

        if (confirmed) {
            await resetData();
            localStorage.removeItem('dashboard_revenue_demo');
            showToast('Données réinitialisées avec succès.');
            setTimeout(() => location.reload(), 1000);
        }
    };

    // --- Data Fetching ---
    const menuItems = JSON.parse(localStorage.getItem('menu_items')) || [];
    const categories = JSON.parse(localStorage.getItem('categories')) || [];
    const clients = JSON.parse(localStorage.getItem('clients')) || [];
    const orders = JSON.parse(localStorage.getItem('orders')) || [];

    // --- Helpers ---
    const getSafeDate = (dateStr) => {
        if (!dateStr) return new Date();
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? new Date() : d;
    };

    const getDemoRevenueData = () => {
        const stored = localStorage.getItem('dashboard_revenue_demo');
        if (stored) return JSON.parse(stored);
        const values = Array.from({ length: 7 }, () => Math.floor(Math.random() * 401) + 100);
        localStorage.setItem('dashboard_revenue_demo', JSON.stringify(values));
        return values;
    };

    // --- State for Filters ---
    let timeRange = 'All';
    let statusFilter = 'All';

    // --- Filter Logic ---
    const applyFilters = () => {
        let filtered = orders;
        const now = new Date();
        const todayStr = now.toDateString();

        if (timeRange !== 'All') {
            filtered = filtered.filter(o => {
                const date = getSafeDate(o.createdAt);
                if (timeRange === 'Today') return date.toDateString() === todayStr;
                if (timeRange === 'Week') {
                    const oneWeekAgo = new Date();
                    oneWeekAgo.setDate(now.getDate() - 7);
                    return date >= oneWeekAgo;
                }
                if (timeRange === 'Month') return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                return true;
            });
        }
        if (statusFilter !== 'All') {
            filtered = filtered.filter(o => o.status === statusFilter);
        }
        return filtered;
    };

    // --- UI Update Function ---
    const updateCharts = () => {
        const filteredOrders = applyFilters();

        // 1. KPIs
        const totalRevenue = filteredOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
        document.getElementById('kpi-revenue').textContent = `${totalRevenue.toFixed(2)} DH`;
        document.getElementById('kpi-orders').textContent = filteredOrders.length;
        document.getElementById('kpi-clients').textContent = clients.length;
        document.getElementById('kpi-items').textContent = menuItems.length;


        // 2. Charts Data Prep

        // Chart 1: Order Status Distribution
        const statusCounts = {};
        filteredOrders.forEach(o => statusCounts[o.status] = (statusCounts[o.status] || 0) + 1);

        const ctxStatus = document.getElementById('chart-status').getContext('2d');
        if (window.myChartStatus) window.myChartStatus.destroy();
        window.myChartStatus = new Chart(ctxStatus, {
            type: 'doughnut',
            data: {
                labels: Object.keys(statusCounts).map(s => {
                    const map = { 'Pending': 'En attente', 'Paid': 'Payée', 'Delivered': 'Livrée', 'Cancelled': 'Annulée' };
                    return map[s] || s;
                }),
                datasets: [{
                    data: Object.values(statusCounts),
                    backgroundColor: ['#FCD34D', '#10B981', '#3B82F6', '#EF4444'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: document.documentElement.classList.contains('dark') ? '#e5e7eb' : '#374151' }
                    }
                }
            }
        });

        // Chart 2: Revenue Trend (Line)
        const revenueByDate = {};
        filteredOrders.forEach(o => {
            if (o.status === 'Cancelled') return;
            const date = getSafeDate(o.createdAt);
            const dateKey = date.toISOString().split('T')[0];
            const amount = Number(o.total) || 0;
            revenueByDate[dateKey] = (revenueByDate[dateKey] || 0) + amount;
        });

        let sortedDates = Object.keys(revenueByDate).sort();
        let chartData = sortedDates.map(d => revenueByDate[d]);
        let chartLabels = sortedDates;

        if (sortedDates.length <= 1 && timeRange !== 'Today') {
            const demoValues = getDemoRevenueData();
            const today = new Date();
            const demoLabels = [];
            const demoData = [...demoValues];
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(today.getDate() - i);
                demoLabels.push(d.toISOString().split('T')[0]);
            }
            if (sortedDates.length > 0) {
                const realLastDate = sortedDates[sortedDates.length - 1];
                const realLastValue = chartData[chartData.length - 1];
                const todayStr = today.toISOString().split('T')[0];
                if (realLastDate === todayStr) demoData[6] = realLastValue;
            }
            chartLabels = demoLabels;
            chartData = demoData;
        }

        const chartRevenueCanvas = document.getElementById('chart-revenue');
        const revenueContainer = chartRevenueCanvas.parentElement;
        const oldMsg = revenueContainer.querySelector('.no-data-msg');
        if (oldMsg) oldMsg.remove();

        if (chartLabels.length === 0) {
            revenueContainer.style.position = 'relative';
            const msg = document.createElement('div');
            msg.className = 'no-data-msg absolute inset-0 flex items-center justify-center text-sm text-gray-400 pointer-events-none';
            msg.innerText = 'Aucune donnée disponible.';
            revenueContainer.appendChild(msg);
        }

        const ctxRevenue = chartRevenueCanvas.getContext('2d');
        if (window.myChartRevenue) window.myChartRevenue.destroy();
        window.myChartRevenue = new Chart(ctxRevenue, {
            type: 'line',
            data: {
                labels: chartLabels,
                datasets: [{
                    label: 'Revenu (DH)',
                    data: chartData,
                    borderColor: '#3B82F6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: document.documentElement.classList.contains('dark') ? '#9ca3af' : '#6b7280' },
                        grid: { color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb' }
                    },
                    x: {
                        ticks: { color: document.documentElement.classList.contains('dark') ? '#9ca3af' : '#6b7280' },
                        grid: { display: false }
                    }
                }
            }
        });

        // Chart 3: Top 5 Items
        const itemCounts = {};
        filteredOrders.forEach(o => {
            if (Array.isArray(o.items)) {
                o.items.forEach(i => {
                    itemCounts[i.name] = (itemCounts[i.name] || 0) + (Number(i.qty) || 0);
                });
            }
        });
        const sortedItems = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

        const ctxTop = document.getElementById('chart-top').getContext('2d');
        if (window.myChartTop) window.myChartTop.destroy();
        window.myChartTop = new Chart(ctxTop, {
            type: 'bar',
            data: {
                labels: sortedItems.map(x => x[0]),
                datasets: [{
                    label: 'Unités vendues',
                    data: sortedItems.map(x => x[1]),
                    backgroundColor: '#8B5CF6',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: document.documentElement.classList.contains('dark') ? '#9ca3af' : '#6b7280' },
                        grid: { display: false }
                    },
                    x: {
                        ticks: { color: document.documentElement.classList.contains('dark') ? '#9ca3af' : '#6b7280' },
                        grid: { color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb' }
                    }
                },
                plugins: {
                    legend: { labels: { color: document.documentElement.classList.contains('dark') ? '#e5e7eb' : '#374151' } }
                }
            }
        });
    };


    // --- Render Structure ---
    container.innerHTML = `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Tableau de Bord</h1>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Vue d'ensemble de votre activité</p>
            </div>
            
            <div class="flex flex-wrap items-center gap-3">
                <button id="reset-data-btn" class="px-4 py-2 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all shadow-sm flex items-center gap-2 text-sm font-medium">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    Réinitialiser les données
                </button>

                <div class="relative">
                    <select id="time-filter" class="pl-3 pr-8 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer appearance-none">
                        <option value="All">Tout le temps</option>
                        <option value="Today">Aujourd'hui</option>
                        <option value="Week">Cette semaine</option>
                        <option value="Month">Ce mois</option>
                    </select>
                     <div class="absolute right-3 top-3 pointer-events-none text-gray-500">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                </div>
            </div>
        </div>

        <!-- KPI Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Revenu Total</p>
                    <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1" id="kpi-revenue">0.00 DH</p>
                </div>
                <div class="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 p-3 rounded-xl">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
            </div>

            <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Commandes</p>
                    <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1" id="kpi-orders">0</p>
                </div>
                <div class="bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 p-3 rounded-xl">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                </div>
            </div>

            <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Plats au Menu</p>
                    <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1" id="kpi-items">0</p>
                </div>
                <div class="bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 p-3 rounded-xl">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                </div>
            </div>

            <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Clients</p>
                    <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1" id="kpi-clients">0</p>
                </div>
                <div class="bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 p-3 rounded-xl">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                </div>
            </div>
        </div>

        <!-- Charts Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Revenue Chart -->
            <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 lg:col-span-2">
                <h3 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Évolution des Revenues</h3>
                <div class="h-64 relative">
                    <canvas id="chart-revenue"></canvas>
                </div>
            </div>

            <!-- Status Distribution -->
            <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Statut des Commandes</h3>
                <div class="h-64">
                    <canvas id="chart-status"></canvas>
                </div>
            </div>

            <!-- Top Items -->
            <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Top 5 Plats Vendus</h3>
                <div class="h-64">
                    <canvas id="chart-top"></canvas>
                </div>
            </div>
        </div>
    `;

    setTimeout(() => {
        document.getElementById('reset-data-btn').addEventListener('click', handleReset);
        document.getElementById('time-filter').addEventListener('change', (e) => {
            timeRange = e.target.value;
            updateCharts();
        });
        updateCharts();
    }, 0);

    return container;
}
