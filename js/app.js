/**
 * Main Application Logic
 * Handles initialization and basic routing based on auth state.
 */

// Imports - These files will be created in subsequent steps
import { renderLogin } from './pages/login.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderLayout } from './ui/layout.js';

const app = document.getElementById('app');

/**
 * Initialize the application
 */
export function init() {
    // Check authentication status
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    // Clear current app content
    app.innerHTML = '';

    if (isLoggedIn) {
        // Render Layout and Dashboard
        const layoutElement = renderLayout();
        app.appendChild(layoutElement);

        // Inject Dashboard into the main content area of the layout
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            const dashboardElement = renderDashboard();
            mainContent.appendChild(dashboardElement);
        } else {
            console.error('Main content area not found in layout.');
        }
    } else {
        // Render Login Page
        const loginElement = renderLogin();
        app.appendChild(loginElement);
    }
}

// Event listener for authentication changes (login/logout)
// This strictly listens for a custom event we will dispatch from login.js and layout.js
document.addEventListener('auth-change', init);

// Initial load
document.addEventListener('DOMContentLoaded', init);
