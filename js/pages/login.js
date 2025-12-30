/**
 * Login Page Component
 * Handles user authentication against hardcoded credentials.
 */

export function renderLogin() {
    const container = document.createElement('div');
    container.className = 'min-h-screen flex items-center justify-center bg-gray-100';

    container.innerHTML = `
        <div class="max-w-md w-full bg-white rounded-lg shadow-lg p-8 transform transition-all duration-300">
            <div class="text-center mb-8">
                <h2 class="text-3xl font-bold text-gray-800">Welcome Back</h2>
                <p class="text-gray-500 mt-2">Sign in to your dashboard</p>
            </div>

            <form id="login-form" class="space-y-6">
                <div>
                    <label for="username" class="block text-sm font-medium text-gray-700 mb-1">Username</label>
                    <input type="text" id="username" name="username" required 
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="Enter username">
                </div>

                <div>
                    <label for="password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input type="password" id="password" name="password" required 
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="Enter password">
                </div>

                <div id="error-message" class="hidden p-3 rounded bg-red-50 text-red-600 text-sm border border-red-200">
                    Invalid username or password.
                </div>

                <button type="submit" 
                    class="w-full bg-primary hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 shadow-md">
                    Sign In
                </button>
            </form>
            
            <div class="mt-6 text-center text-xs text-gray-400">
                <p>Default credentials: admin / admin</p>
            </div>
        </div>
    `;

    const form = container.querySelector('#login-form');
    const errorMsg = container.querySelector('#error-message');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = form.username.value;
        const password = form.password.value;

        if (username === 'admin' && password === 'admin') {
            localStorage.setItem('isLoggedIn', 'true');
            document.dispatchEvent(new Event('auth-change'));
        } else {
            errorMsg.classList.remove('hidden');
            // Shake animation effect could be added here
        }
    });

    return container;
}
