// Generate random data for demonstration
function generateRandomData() {
    return {
        categories: {
            labels: ['Electronics', 'Clothing', 'Furniture', 'Books', 'Sports'],
            data: [30, 25, 15, 20, 10]
        },
        trend: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            data: [65, 78, 90, 85, 95, 110]
        },
        tags: {
            labels: ['Gaming', 'Wireless', 'Premium', 'Budget', 'Professional'],
            data: [45, 38, 35, 32, 28]
        },
        prices: {
            labels: ['$0-$50', '$51-$100', '$101-$500', '$501-$1000', '$1000+'],
            data: [40, 35, 15, 7, 3]
        }
    };
}

// Initialize all charts when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const data = generateRandomData();

    // Category Distribution Chart (Pie)
    new Chart(document.getElementById('categoryChart'), {
        type: 'pie',
        data: {
            labels: data.categories.labels,
            datasets: [{
                data: data.categories.data,
                backgroundColor: [
                    '#4F46E5',
                    '#7C3AED',
                    '#EC4899',
                    '#F59E0B',
                    '#10B981'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    // Product Upload Trend Chart (Line)
    new Chart(document.getElementById('trendChart'), {
        type: 'line',
        data: {
            labels: data.trend.labels,
            datasets: [{
                label: 'Products Uploaded',
                data: data.trend.data,
                borderColor: '#4F46E5',
                tension: 0.4,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Top Tags Chart (Bar)
    new Chart(document.getElementById('tagsChart'), {
        type: 'bar',
        data: {
            labels: data.tags.labels,
            datasets: [{
                label: 'Number of Products',
                data: data.tags.data,
                backgroundColor: '#4F46E5'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Price Range Distribution Chart (Bar)
    new Chart(document.getElementById('priceChart'), {
        type: 'bar',
        data: {
            labels: data.prices.labels,
            datasets: [{
                label: 'Number of Products',
                data: data.prices.data,
                backgroundColor: '#4F46E5'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Load sample data for tables
    loadSampleTableData();
});

// Load sample data for products and invoices tables
function loadSampleTableData() {
    // Sample products data
    const products = [
        { title: 'Gaming Keyboard', price: '$99.99', category: 'Electronics', tags: ['Gaming', 'USB-C'] },
        { title: 'Wireless Mouse', price: '$45.99', category: 'Electronics', tags: ['Wireless', 'Gaming'] },
        { title: 'Office Chair', price: '$199.99', category: 'Furniture', tags: ['Ergonomic', 'Professional'] },
        { title: 'Monitor Stand', price: '$29.99', category: 'Accessories', tags: ['Desktop', 'Organization'] }
    ];

    // Sample invoices data
    const invoices = [
        { number: 'INV-001', date: '2024-03-28', amount: '$299.99', status: 'Paid' },
        { number: 'INV-002', date: '2024-03-27', amount: '$149.99', status: 'Pending' },
        { number: 'INV-003', date: '2024-03-26', amount: '$89.99', status: 'Paid' },
        { number: 'INV-004', date: '2024-03-25', amount: '$199.99', status: 'Processing' }
    ];

    // Populate products table
    const productsTableBody = document.getElementById('productsTableBody');
    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${product.title}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${product.price}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${product.category}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex gap-1">
                    ${product.tags.map(tag => `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">${tag}</span>`).join('')}
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                <a href="#" class="hover:text-indigo-900">View details</a>
            </td>
        `;
        productsTableBody.appendChild(row);
    });

    // Populate invoices table
    const invoicesTableBody = document.getElementById('invoicesTableBody');
    invoices.forEach(invoice => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${invoice.number}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${invoice.date}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${invoice.amount}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    invoice.status === 'Paid' ? 'bg-green-100 text-green-800' :
                    invoice.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                }">
                    ${invoice.status}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                <a href="#" class="hover:text-indigo-900">View invoice</a>
            </td>
        `;
        invoicesTableBody.appendChild(row);
    });
} 