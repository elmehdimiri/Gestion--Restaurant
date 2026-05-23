/**
 * API Service
 * Handles data seeding from external APIs and data reset functionality.
 */

// API Enpoints
const RECIPES_URL = 'https://dummyjson.com/recipes?limit=30';
const USERS_URL = 'https://dummyjson.com/users?limit=30';

/**
 * Generate a random price between min and max
 */
function getRandomPrice(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Fetch data from APIs and seed localStorage
 */
export async function fetchAndSeedData() {
    try {
        console.log('Fetching data from APIs...');

        // 1. Fetch Recipes -> Menu Items & Categories
        const recipesResponse = await fetch(RECIPES_URL);
        const recipesData = await recipesResponse.json();

        // Map recipes to our menu_items format
        const menuItems = recipesData.recipes.map(r => {
            // Determine category: try mealType[0], then cuisine, then 'Autre'
            let category = 'Autre';
            if (r.mealType && r.mealType.length > 0) {
                category = r.mealType[0];
            } else if (r.cuisine) {
                category = r.cuisine;
            }

            // Capitalize category
            category = category.charAt(0).toUpperCase() + category.slice(1);

            return {
                id: r.id.toString(),
                name: r.name,
                price: getRandomPrice(25, 120), // Random price between 25 and 120 DH
                category: category,
                img: r.image
            };
        });

        // Extract unique categories from the mapped items
        const uniqueCategories = [...new Set(menuItems.map(item => item.category))];
        const categories = uniqueCategories.map((cat, index) => ({
            id: index.toString(),
            name: cat,
            description: 'Catégorie importée'
        }));

        // 2. Fetch Users -> Clients
        const usersResponse = await fetch(USERS_URL);
        const usersData = await usersResponse.json();

        const clients = usersData.users.map(u => ({
            id: u.id.toString(),
            fullName: `${u.firstName} ${u.lastName}`,
            phone: u.phone,
            email: u.email
        }));

        // 3. Save to LocalStorage
        localStorage.setItem('menu_items', JSON.stringify(menuItems));
        localStorage.setItem('categories', JSON.stringify(categories));
        localStorage.setItem('clients', JSON.stringify(clients));

        // Initialize empty orders if they don't exist, but reset clears them usually.
        // If we are just seeding missing data, we might not want to touch orders if they exist?
        // But resetData calls this function too.
        // Let's safe-guard: if orders exist, don't overwrite with empty array unless we handled it in resetData (which clears it first).
        if (!localStorage.getItem('orders')) {
            localStorage.setItem('orders', JSON.stringify([]));
        }

        console.log(`Seeding complete: ${menuItems.length} items, ${categories.length} categories, ${clients.length} clients.`);
        return true;

    } catch (error) {
        console.error('Error seeding data:', error);
        return false;
    }
}

/**
 * Seed data only if local storage is empty (missing menu_items or clients)
 */
export async function seedIfEmpty() {
    const items = JSON.parse(localStorage.getItem('menu_items')) || [];
    const clients = JSON.parse(localStorage.getItem('clients')) || [];

    // If either is missing/empty, we seed.
    if (items.length === 0 || clients.length === 0) {
        console.log('Storage empty or incomplete, seeding demo data...');
        return await fetchAndSeedData();
    }
    return false;
}

/**
 * Reset all application data and re-seed
 */
export async function resetData() {
    // Clear relevant keys
    localStorage.removeItem('menu_items');
    localStorage.removeItem('categories');
    localStorage.removeItem('clients');
    localStorage.removeItem('orders');

    // Re-seed
    return await fetchAndSeedData();
}
