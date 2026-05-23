/**
 * Main Application Logic
 * Handles initialization and basic routing based on auth state.
 */

import { renderLogin } from './pages/login.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderMenuItems } from './pages/menuItems.js';
import { renderCategories } from './pages/categories.js';
import { renderClients } from './pages/clients.js';
import { renderOrders } from './pages/orders.js';
import { renderOrderDetails } from './pages/orderDetails.js';
import { renderLayout } from './ui/layout.js';
import { seedIfEmpty } from './api.js';

const app = document.getElementById('app');

/**
 * Handle Routing based on Hash
 */
function handleRouting() {
    let hash = window.location.hash || '#dashboard';
    const mainContent = document.getElementById('main-content');

    if (!mainContent) return;

    mainContent.innerHTML = '';

    // Handle parameterized routes
    if (hash.startsWith('#order-details')) {
        const params = new URLSearchParams(hash.split('?')[1]);
        const id = params.get('id');
        if (id) {
            mainContent.appendChild(renderOrderDetails(id));
            updateActiveLink('#orders'); // Keep 'Orders' active in sidebar
            return;
        }
    }

    switch (hash) {
        case '#dashboard':
            mainContent.appendChild(renderDashboard());
            updateActiveLink('#dashboard');
            break;
        case '#menu-items':
            mainContent.appendChild(renderMenuItems());
            updateActiveLink('#menu-items');
            break;
        case '#categories':
            mainContent.appendChild(renderCategories());
            updateActiveLink('#categories');
            break;
        case '#clients':
            mainContent.appendChild(renderClients());
            updateActiveLink('#clients');
            break;
        case '#orders':
            mainContent.appendChild(renderOrders());
            updateActiveLink('#orders');
            break;
        default:
            mainContent.appendChild(renderDashboard());
            updateActiveLink('#dashboard');
            break;
    }
}

/**
 * Simple helper to update active sidebar link styles
 */
function updateActiveLink(hash) {
    const links = document.querySelectorAll('aside nav a');
    links.forEach(link => {
        const href = link.getAttribute('href');
        // Simple check: if hash matches href exactly
        if (href === hash) {
            link.className = 'flex items-center px-6 py-3 bg-gray-800 text-white border-l-4 border-primary';
        } else {
            link.className = 'flex items-center px-6 py-3 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors border-l-4 border-transparent hover:border-gray-600';
        }
    });
}

/**
 * Initialize the application
 */
export async function init() {
    // Check authentication status
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    if (isLoggedIn) {
        // Create Layout first
        if (!document.getElementById('main-content')) {
            app.innerHTML = '';
            app.appendChild(renderLayout());
        }

        // Attempt Seeding (only if empty)
        await seedIfEmpty();

        // Trigger routing
        handleRouting();
    } else {
        app.innerHTML = '';
        app.appendChild(renderLogin());
    }
}

// Event listener for authentication changes
document.addEventListener('auth-change', () => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn) {
        window.location.hash = '#dashboard';
    }
    app.innerHTML = '';
    init();
});

// Event listener for hash changes
window.addEventListener('hashchange', () => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn) {
        handleRouting();
    }
});

// Initial load
document.addEventListener('DOMContentLoaded', init);
