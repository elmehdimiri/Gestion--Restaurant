/**
 * Layout Component
 * Renders the Sidebar and Top Navbar.
 * Provides the container for the main page content.
 */

export function renderLayout() {
    const container = document.createElement('div');
    container.className = 'flex h-screen bg-gray-100';

    container.innerHTML = `
        <!-- Sidebar -->
        <aside class="w-64 bg-secondary text-white hidden md:flex flex-col flex-shrink-0 transition-all duration-300">
            <div class="h-16 flex items-center justify-center border-b border-gray-700 bg-gray-900">
                <span class="text-xl font-bold tracking-wider">RestoAdmin</span>
            </div>
            
            <nav class="flex-1 overflow-y-auto py-4">
                <ul class="space-y-1">
                    <li>
                        <a href="#" class="flex items-center px-6 py-3 bg-gray-800 text-white border-l-4 border-primary">
                            <span class="font-medium">Dashboard</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="flex items-center px-6 py-3 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors border-l-4 border-transparent hover:border-gray-600">
                            <span class="font-medium">Menu Items</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="flex items-center px-6 py-3 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors border-l-4 border-transparent hover:border-gray-600">
                            <span class="font-medium">Categories</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="flex items-center px-6 py-3 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors border-l-4 border-transparent hover:border-gray-600">
                            <span class="font-medium">Clients</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="flex items-center px-6 py-3 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors border-l-4 border-transparent hover:border-gray-600">
                            <span class="font-medium">Orders</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="flex items-center px-6 py-3 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors border-l-4 border-transparent hover:border-gray-600">
                            <span class="font-medium">Tables</span>
                        </a>
                    </li>
                </ul>
            </nav>
            
            <div class="p-4 border-t border-gray-700">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-xs font-bold">AD</div>
                    <div class="text-sm">
                        <p class="font-medium">Admin User</p>
                        <p class="text-xs text-gray-500">admin@restoadmin.com</p>
                    </div>
                </div>
            </div>
        </aside>

        <!-- Main Content Wrapper -->
        <div class="flex-1 flex flex-col overflow-hidden">
            <!-- Top Navbar -->
            <header class="h-16 bg-white shadow-sm flex items-center justify-between px-6 z-10">
                <div class="flex items-center">
                   <!-- Mobile menu button placeholder -->
                   <button class="md:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100 focus:outline-none">
                        <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                   </button>
                   <h1 class="text-xl font-semibold text-gray-800 md:hidden ml-4">RestoAdmin</h1>
                </div>

                <div class="flex items-center space-x-4">
                    <!-- Language Dropdown Placeholder -->
                    <div class="relative group">
                        <button class="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-900 focus:outline-none">
                            <span>EN</span>
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                        </button>
                    </div>

                    <div class="h-6 w-px bg-gray-300 mx-2"></div>

                    <!-- Logout Button -->
                    <button id="logout-btn" class="text-sm text-red-600 hover:text-red-700 font-medium focus:outline-none">
                        Logout
                    </button>
                </div>
            </header>

            <!-- Page Content -->
            <main id="main-content" class="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
                <!-- Dashboard content will be injected here -->
            </main>
        </div>
    `;

    // Attach Logout Event Listener
    const logoutBtn = container.querySelector('#logout-btn');
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('isLoggedIn');
        document.dispatchEvent(new Event('auth-change'));
    });

    return container;
}
