/**
 * Order Details Page
 */

import { showToast } from '../utils/toast.js';

export function renderOrderDetails() {
    const container = document.createElement('div');
    container.className = 'space-y-6 animate-fade-in pb-20';

    // Extract ID from hash: #order-details?id=123
    const hash = window.location.hash;
    const urlParams = new URLSearchParams(hash.split('?')[1]);
    const orderId = urlParams.get('id');

    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const order = orders.find(o => o.id === orderId);

    if (!order) {
        container.innerHTML = `
            <div class="text-center py-20">
                <h2 class="text-2xl font-bold text-gray-700 dark:text-gray-300">Commande introuvable</h2>
                <a href="#orders" class="text-primary hover:underline mt-4 inline-block">Retour aux commandes</a>
            </div>
        `;
        return container;
    }

    const getStatusBadge = (status) => {
        const colors = {
            'Pending': 'bg-yellow-50 text-yellow-700 border border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-900',
            'Paid': 'bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-900',
            'Delivered': 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-900',
            'Cancelled': 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-900'
        };
        const labels = {
            'Pending': 'En attente',
            'Paid': 'Payée',
            'Delivered': 'Livrée',
            'Cancelled': 'Annulée'
        };
        return `<span class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${colors[status] || 'bg-gray-100'}">${labels[status] || status}</span>`;
    };

    const handleExportPDF = () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text(`Commande #${order.id}`, 14, 20);

        doc.setFontSize(12);
        doc.text(`Client: ${order.clientName}`, 14, 30);
        doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`, 14, 36);
        doc.text(`Statut: ${order.status}`, 14, 42);

        if (order.discountCode) {
            doc.setFontSize(10);
            doc.setTextColor(0, 150, 0);
            doc.text(`Code Promo appliqué: ${order.discountCode}`, 14, 48);
            doc.setTextColor(0, 0, 0); // Reset
            doc.setFontSize(12);
        }

        const tableData = order.items.map(item => [
            item.name,
            item.qty.toString(),
            item.price.toFixed(2) + ' DH',
            (item.qty * item.price).toFixed(2) + ' DH'
        ]);

        let footerData = [];

        // Logic to show discount rows in PDF
        if (order.discountAmount > 0) {
            const subtotal = order.totalBeforeDiscount || (parseFloat(order.total) + parseFloat(order.discountAmount));
            footerData.push(['', '', 'Sous-total', subtotal.toFixed(2) + ' DH']);
            footerData.push(['', '', 'Remise', '-' + parseFloat(order.discountAmount).toFixed(2) + ' DH']);
            footerData.push(['', '', 'Total à payer', parseFloat(order.total).toFixed(2) + ' DH']);
        } else {
            footerData.push(['', '', 'Total', parseFloat(order.total).toFixed(2) + ' DH']);
        }

        doc.autoTable({
            startY: 55,
            head: [['Article', 'Qté', 'Prix U.', 'Total']],
            body: tableData,
            foot: footerData,
            theme: 'grid',
            headStyles: { fillColor: [59, 130, 246] },
            footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' } // Custom footer style
        });

        doc.save(`commande_${order.id}.pdf`);
        showToast('Facture téléchargée.');
    };

    // UI Calculation for compatibility
    const hasDiscount = order.discountAmount && order.discountAmount > 0;
    const subtotal = order.totalBeforeDiscount !== undefined
        ? parseFloat(order.totalBeforeDiscount)
        : (hasDiscount ? parseFloat(order.total) + parseFloat(order.discountAmount) : parseFloat(order.total));

    container.innerHTML = `
        <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
                <a href="#orders" class="p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                </a>
                <div>
                     <h1 class="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                        Commande #${order.id.slice(-6)}
                        ${getStatusBadge(order.status)}
                    </h1>
                    <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Créée le ${new Date(order.createdAt).toLocaleString()}
                    </p>
                </div>
            </div>
            <button id="export-pdf-btn" class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-2 text-sm font-medium">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                Facture PDF
            </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Client Info -->
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                <h3 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Client</h3>
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-xl">👤</div>
                    <div>
                        <p class="font-medium text-gray-900 dark:text-white">${order.clientName}</p>
                        <p class="text-sm text-gray-500 dark:text-gray-400">ID: ${order.clientId}</p>
                    </div>
                </div>
                ${order.discountCode ? `
                    <div class="mt-6 p-3 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/50 rounded-lg">
                        <p class="text-xs text-green-600 dark:text-green-400 font-semibold uppercase">Code Promo Appliqué</p>
                        <p class="text-lg font-bold text-green-700 dark:text-green-300">${order.discountCode}</p>
                        <p class="text-sm text-green-600 dark:text-green-400">-${parseFloat(order.discountAmount).toFixed(2)} DH</p>
                    </div>
                ` : ''}
            </div>

            <!-- Order Summary -->
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 md:col-span-2">
                <h3 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Détails de la commande</h3>
                <div class="overflow-hidden rounded-xl border border-gray-100 dark:border-gray-700">
                    <table class="min-w-full divide-y divide-gray-100 dark:divide-gray-700">
                        <thead class="bg-gray-50 dark:bg-gray-700/50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Article</th>
                                <th class="px-6 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Qté</th>
                                <th class="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Prix U.</th>
                                <th class="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Total</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                            ${order.items.map(item => `
                                <tr>
                                    <td class="px-6 py-4 text-sm text-gray-900 dark:text-white font-medium">${item.name}</td>
                                    <td class="px-6 py-4 text-center text-sm text-gray-600 dark:text-gray-300">${item.qty}</td>
                                    <td class="px-6 py-4 text-right text-sm text-gray-600 dark:text-gray-300 font-mono">${parseFloat(item.price).toFixed(2)} DH</td>
                                    <td class="px-6 py-4 text-right text-sm font-bold text-gray-900 dark:text-white font-mono">${(item.price * item.qty).toFixed(2)} DH</td>
                                </tr>
                            `).join('')}
                        </tbody>
                        <tfoot class="bg-gray-50 dark:bg-gray-700/50">
                            ${hasDiscount ? `
                                <tr>
                                    <td colspan="3" class="px-6 py-3 text-right font-medium text-gray-500 dark:text-gray-400 text-xs tracking-wider">Sous-total</td>
                                    <td class="px-6 py-3 text-right font-bold text-gray-700 dark:text-gray-300 font-mono">${subtotal.toFixed(2)} DH</td>
                                </tr>
                                <tr>
                                    <td colspan="3" class="px-6 py-3 text-right font-medium text-green-600 dark:text-green-400 text-xs tracking-wider">Remise (${order.discountCode})</td>
                                    <td class="px-6 py-3 text-right font-bold text-green-600 dark:text-green-400 font-mono">-${parseFloat(order.discountAmount).toFixed(2)} DH</td>
                                </tr>
                            ` : ''}
                            <tr>
                                <td colspan="3" class="px-6 py-4 text-right font-bold text-gray-700 dark:text-gray-300 uppercase text-xs tracking-wider">Total Général</td>
                                <td class="px-6 py-4 text-right font-black text-xl text-primary dark:text-blue-400 font-mono">${parseFloat(order.total).toFixed(2)} DH</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    `;

    setTimeout(() => {
        document.getElementById('export-pdf-btn').addEventListener('click', handleExportPDF);
    }, 0);

    return container;
}
