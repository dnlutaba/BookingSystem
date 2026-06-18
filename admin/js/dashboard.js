// Dashboard initialization
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    refreshData();
    // Refresh data every 30 seconds
    setInterval(refreshData, 30000);
});

// Authentication check
function checkAuth() {
    const token = localStorage.getItem('admin_token');
    if (!token) {
        window.location.href = '/login.html';
        return false;
    }
    return token;
}

// Initialize dashboard
async function initializeDashboard() {
    const token = checkAuth();
    if (!token) return;

    // Initialize charts
    initializeTrafficChart();
    initializeResponseTimeChart();
    
    // Load initial data
    await Promise.all([
        loadStats(),
        loadRecentActivity(),
        loadAlerts()
    ]);
}

// Refresh all data
async function refreshData() {
    const token = checkAuth();
    if (!token) return;

    await Promise.all([
        loadStats(),
        loadRecentActivity(),
        loadAlerts()
    ]);
}

// Load system statistics
async function loadStats() {
    try {
        const response = await fetch('/api/admin/stats', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to load stats');
        
        const stats = await response.json();
        
        // Update stats cards
        document.getElementById('activeUsers').textContent = stats.unique_users_today;
        document.getElementById('successRate').textContent = 
            `${((1 - stats.errors_today / stats.total_requests) * 100).toFixed(1)}%`;
        document.getElementById('errorRate').textContent = 
            `${((stats.errors_today / stats.total_requests) * 100).toFixed(1)}%`;
        document.getElementById('avgResponseTime').textContent = 
            `${Math.round(stats.average_response_time)}ms`;
        
        // Update charts
        updateTrafficChart(stats.requests_per_endpoint);
        
    } catch (error) {
        console.error('Error loading stats:', error);
        showError('Failed to load system statistics');
    }
}

// Load recent activity
async function loadRecentActivity() {
    try {
        const response = await fetch('/api/admin/logs?limit=10', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to load activity');
        
        const logs = await response.json();
        const tbody = document.getElementById('recentActivity');
        tbody.innerHTML = '';
        
        logs.data.forEach(log => {
            const tr = document.createElement('tr');
            tr.className = 'border-t';
            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${new Date(log.request_time).toLocaleString()}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${log.method} ${log.path}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${log.user_id ? `User ${log.user_id}` : 'Anonymous'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                    <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${log.status_code < 400 ? 'bg-green-100 text-green-800' : 
                          log.status_code < 500 ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'}">
                        ${log.status_code}
                    </span>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
    } catch (error) {
        console.error('Error loading activity:', error);
        showError('Failed to load recent activity');
    }
}

// Load system alerts
async function loadAlerts() {
    try {
        const response = await fetch('/api/admin/alerts', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to load alerts');
        
        const alerts = await response.json();
        const alertsCount = document.querySelector('#alertsCount span');
        alertsCount.textContent = alerts.length;
        
        // Update alerts section if it's visible
        if (!document.getElementById('alerts').classList.contains('hidden')) {
            displayAlerts(alerts);
        }
        
    } catch (error) {
        console.error('Error loading alerts:', error);
        showError('Failed to load system alerts');
    }
}

// Initialize traffic chart
function initializeTrafficChart() {
    const ctx = document.getElementById('trafficChart').getContext('2d');
    window.trafficChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Requests',
                data: [],
                borderColor: 'rgb(59, 130, 246)',
                tension: 0.1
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
}

// Initialize response time chart
function initializeResponseTimeChart() {
    const ctx = document.getElementById('responseTimeChart').getContext('2d');
    window.responseTimeChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Response Time (ms)',
                data: [],
                borderColor: 'rgb(234, 179, 8)',
                tension: 0.1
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
}

// Update traffic chart
function updateTrafficChart(data) {
    window.trafficChart.data.labels = data.map(d => d.path);
    window.trafficChart.data.datasets[0].data = data.map(d => d.count);
    window.trafficChart.update();
}

// Show section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.add('hidden');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.remove('hidden');
    
    // Update header
    document.getElementById('currentSection').textContent = 
        sectionId.charAt(0).toUpperCase() + sectionId.slice(1);
    
    // Load section-specific data
    if (sectionId === 'logs') loadLogs();
    else if (sectionId === 'errors') loadErrors();
    else if (sectionId === 'alerts') loadAlerts();
    else if (sectionId === 'users') loadUsers();
}

// Show error message
function showError(message) {
    // Implementation depends on your UI design
    console.error(message);
}

// Logout function
function logout() {
    localStorage.removeItem('admin_token');
    window.location.href = '/login.html';
}

// Additional functions for other sections...
// These would be implemented based on your specific requirements
