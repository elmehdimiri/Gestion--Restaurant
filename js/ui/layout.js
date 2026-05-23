/**
 * Layout Component
 * Defines the main application structure (Sidebar, Navbar).
 */
import { confirmAction } from '../ui/confirmModal.js';

export function renderLayout() {
    const container = document.createElement('div');
    container.className = 'flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200';

    container.innerHTML = `
        <!-- Sidebar -->
        <aside class="w-20 lg:w-64 bg-gray-900 dark:bg-gray-950 text-white flex flex-col transition-all duration-300 shadow-xl z-20">
            <div class="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-gray-800 dark:border-gray-800">
                <div class="flex items-center gap-3">
                    <div class="bg-primary p-2 rounded-lg">
                        <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
                    </div>
                    <span class="text-xl font-bold hidden lg:block tracking-tight text-gray-100">RestoManager</span>
                </div>
            </div>

            <nav class="flex-1 py-6 space-y-1">
                <a href="#dashboard" class="flex items-center px-4 py-3 text-gray-400 hover:bg-gray-800 dark:hover:bg-gray-900 hover:text-white transition-all border-l-4 border-transparent group">
                    <svg class="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                    <span class="ml-3 hidden lg:block font-medium">Tableau de Bord</span>
                </a>
                
                <p class="px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider mt-6 mb-2 hidden lg:block">Gestion</p>
                
                <a href="#orders" class="flex items-center px-4 py-3 text-gray-400 hover:bg-gray-800 dark:hover:bg-gray-900 hover:text-white transition-all border-l-4 border-transparent group">
                    <svg class="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
                    <span class="ml-3 hidden lg:block font-medium">Commandes</span>
                </a>
                 <a href="#menu-items" class="flex items-center px-4 py-3 text-gray-400 hover:bg-gray-800 dark:hover:bg-gray-900 hover:text-white transition-all border-l-4 border-transparent group">
                    <svg class="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                    <span class="ml-3 hidden lg:block font-medium">Menu</span>
                </a>
                <a href="#categories" class="flex items-center px-4 py-3 text-gray-400 hover:bg-gray-800 dark:hover:bg-gray-900 hover:text-white transition-all border-l-4 border-transparent group">
                    <svg class="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                    <span class="ml-3 hidden lg:block font-medium">Catégories</span>
                </a>
                
                <p class="px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider mt-6 mb-2 hidden lg:block">Utilisateurs</p>

                <a href="#clients" class="flex items-center px-4 py-3 text-gray-400 hover:bg-gray-800 dark:hover:bg-gray-900 hover:text-white transition-all border-l-4 border-transparent group">
                    <svg class="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                    <span class="ml-3 hidden lg:block font-medium">Clients</span>
                </a>
            </nav>

            <div class="p-4 border-t border-gray-800 dark:border-gray-800">
                <button id="logout-btn" class="flex items-center w-full px-4 py-3 text-gray-400 hover:bg-gray-800 dark:hover:bg-gray-900 hover:text-white transition-all rounded-lg group">
                    <svg class="w-6 h-6 group-hover:text-red-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                    <span class="ml-3 hidden lg:block font-medium">Déconnexion</span>
                </button>
            </div>
        </aside>

        <!-- Main Content -->
        <main class="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <!-- Navbar -->
            <header class="bg-white dark:bg-gray-800 shadow-sm z-10 sticky top-0 border-b border-gray-100 dark:border-gray-700 transition-colors duration-200">
                <div class="px-6 py-4 flex items-center justify-between">
                    <h2 class="text-xl font-bold text-gray-800 dark:text-gray-100 lg:hidden">RestoManager</h2>
                    <div class="flex items-center justify-end w-full gap-4">
                        <!-- Theme Toggle -->
                        <button id="theme-toggle" class="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors" title="Changer de thème">
                            <!-- Sun (for dark mode) -->
                            <svg id="theme-icon-sun" class="w-6 h-6 hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                            <!-- Moon (for light mode) -->
                            <svg id="theme-icon-moon" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
                        </button>
                        
                        <div class="flex items-center gap-2">
                            <span class="relative flex h-3 w-3">
                              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                              <span class="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                            </span>
                            <span class="text-sm font-medium text-gray-600 dark:text-gray-300">Admin Connecté</span>
                        </div>
                        <div class="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden border border-gray-300 dark:border-gray-600">
                            <svg class="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                        </div>
                    </div>
                </div>
            </header>
            
            <div id="main-content" class="p-6 lg:p-10 text-gray-800 dark:text-gray-200">
                <!-- Dynamic Content -->
            </div>
        </main>
    `;

    // --- Logout Handler ---
    const handleLogout = async () => {
        const confirmed = await confirmAction({
            title: 'Déconnexion',
            message: 'Voulez-vous vraiment vous déconnecter ?',
            confirmText: 'Se déconnecter',
            cancelText: 'Annuler',
            isDestructive: true
        });

        if (confirmed) {
            localStorage.removeItem('isLoggedIn');
            document.dispatchEvent(new Event('auth-change'));
        }
    };

    container.querySelector('#logout-btn').addEventListener('click', handleLogout);

    // --- Theme Handler ---
    const themeToggleBtn = container.querySelector('#theme-toggle');
    const sunIcon = container.querySelector('#theme-icon-sun');
    const moonIcon = container.querySelector('#theme-icon-moon');

    const updateThemeIcon = (isDark) => {
        if (isDark) {
            sunIcon.classList.remove('hidden');
            moonIcon.classList.add('hidden');
        } else {
            sunIcon.classList.add('hidden');
            moonIcon.classList.remove('hidden');
        }
    };

    // Init Icon
    updateThemeIcon(document.documentElement.classList.contains('dark'));

    themeToggleBtn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        updateThemeIcon(isDark);
    });

    return container;
}
