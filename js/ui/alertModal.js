/**
 * Custom Alert Modal (Promise-based)
 */

export function showAlert({ title, message, type = 'info', buttonText = 'Compris' }) {
    return new Promise((resolve) => {
        const modalId = 'alert-modal-' + Date.now();
        const backdropInfo = 'backdrop-blur-sm transition-opacity bg-black/50';

        const modal = document.createElement('div');
        modal.id = modalId;
        modal.className = `fixed inset-0 z-[100] flex items-center justify-center p-4 ${backdropInfo} animate-fade-in`;

        let iconHtml = '';
        let colorClass = '';

        if (type === 'success') {
            colorClass = 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
            iconHtml = `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>`;
        } else if (type === 'error') {
            colorClass = 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
            iconHtml = `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>`;
        } else if (type === 'warning') {
            colorClass = 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
            iconHtml = `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
        } else {
            colorClass = 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30';
            iconHtml = `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
        }

        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-scale-in border border-gray-100 dark:border-gray-700 transform transition-all">
                <div class="text-center">
                    <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full ${colorClass} mb-4">
                        ${iconHtml}
                    </div>
                    <h3 class="text-lg leading-6 font-bold text-gray-900 dark:text-white mb-2">${title}</h3>
                    <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">${message}</p>
                </div>
                <div class="flex justify-center">
                    <button id="${modalId}-ok" class="w-full px-5 py-2.5 bg-gray-900 hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 text-white rounded-xl font-medium shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500">
                        ${buttonText}
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const cleanup = () => {
            modal.classList.add('opacity-0');
            setTimeout(() => modal.remove(), 200);
        };

        document.getElementById(`${modalId}-ok`).addEventListener('click', () => {
            cleanup();
            resolve();
        });
    });
}
