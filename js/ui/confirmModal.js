/**
 * Custom Confirmation Modal (Promise-based)
 */

export function confirmAction({ title, message, confirmText = 'Confirmer', cancelText = 'Annuler', isDestructive = false }) {
    return new Promise((resolve) => {
        const modalId = 'confirm-modal-' + Date.now();
        const backdropInfo = 'backdrop-blur-sm transition-opacity bg-black/50';

        const modal = document.createElement('div');
        modal.id = modalId;
        modal.className = `fixed inset-0 z-[100] flex items-center justify-center p-4 ${backdropInfo} animate-fade-in`;

        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-in border border-gray-100 dark:border-gray-700 transform transition-all">
                <div class="text-center">
                    <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full ${isDestructive ? 'bg-red-100 dark:bg-red-900/30' : 'bg-blue-100 dark:bg-blue-900/30'} mb-4">
                        ${isDestructive
                ? `<svg class="h-6 w-6 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>`
                : `<svg class="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`
            }
                    </div>
                    <h3 class="text-lg leading-6 font-bold text-gray-900 dark:text-white mb-2">${title}</h3>
                    <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">${message}</p>
                </div>
                <div class="flex justify-center gap-3">
                    <button id="${modalId}-cancel" class="px-5 py-2.5 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500">
                        ${cancelText}
                    </button>
                    <button id="${modalId}-confirm" class="px-5 py-2.5 ${isDestructive ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' : 'bg-primary hover:bg-blue-700 focus:ring-blue-500'} text-white rounded-xl font-medium shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2">
                        ${confirmText}
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const cleanup = () => {
            modal.classList.add('opacity-0');
            setTimeout(() => modal.remove(), 200);
        };

        document.getElementById(`${modalId}-cancel`).addEventListener('click', () => {
            cleanup();
            resolve(false);
        });

        document.getElementById(`${modalId}-confirm`).addEventListener('click', () => {
            cleanup();
            resolve(true);
        });
    });
}
