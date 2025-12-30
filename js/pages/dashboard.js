export function renderDashboard() {
    const div = document.createElement('div');

    div.innerHTML = `
        <h1 class="text-2xl font-bold mb-4">Dashboard</h1>

        <div class="grid grid-cols-2 gap-4">
            <div class="p-4 bg-white rounded shadow">Total Orders: 0</div>
            <div class="p-4 bg-white rounded shadow">Total Clients: 0</div>
            <div class="p-4 bg-white rounded shadow">Total Products: 0</div>
            <div class="p-4 bg-white rounded shadow">Revenue: 0 DH</div>
        </div>
    `;

    return div;
}
