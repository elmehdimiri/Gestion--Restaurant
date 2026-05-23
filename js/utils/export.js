/**
 * Export Utilities
 */

/**
 * Converts an array of objects to a CSV string and triggers a download.
 * @param {string} filename - The name of the file to download (e.g., 'report.csv')
 * @param {Array} rows - Array of objects containing data.
 * @param {Array} headers - Array of column headers { label: 'Name', key: 'name' }
 */
export function exportToCSV(filename, rows, headers) {
    if (!rows || !rows.length) {
        alert("Aucune donnée à exporter.");
        return;
    }

    const separator = ',';

    // Create Header Row
    const headerRow = headers.map(header => `"${header.label}"`).join(separator);

    // Create Content Rows
    const csvContent = rows.map(row => {
        return headers.map(header => {
            let cell = row[header.key] === null || row[header.key] === undefined ? '' : row[header.key];
            cell = cell.toString().replace(/"/g, '""'); // Escape quotes
            return `"${cell}"`;
        }).join(separator);
    }).join('\n');

    const csvData = `\uFEFF${headerRow}\n${csvContent}`; // Add BOM for Excel UTF-8 compatibility
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });

    // Trigger Download
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}
