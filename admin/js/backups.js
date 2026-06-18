// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    loadSystemInfo();
    loadBackups();
});

// Load system information
async function loadSystemInfo() {
    try {
        const response = await fetch('/api/admin/stats', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to load system info');
        
        const stats = await response.json();
        
        // Update disk usage
        const diskUsageBar = document.getElementById('diskUsageBar');
        const diskUsagePercent = document.getElementById('diskUsagePercent');
        const diskUsageFree = document.getElementById('diskUsageFree');
        const diskUsageTotal = document.getElementById('diskUsageTotal');
        
        const usedPercent = stats.disk_usage.used_percent;
        diskUsageBar.style.width = `${usedPercent}%`;
        diskUsageBar.className = `h-2.5 rounded-full ${
            usedPercent > 90 ? 'bg-red-600' :
            usedPercent > 70 ? 'bg-yellow-600' :
            'bg-blue-600'
        }`;
        
        diskUsagePercent.textContent = usedPercent;
        diskUsageFree.textContent = formatBytes(stats.disk_usage.free, 2);
        diskUsageTotal.textContent = formatBytes(stats.disk_usage.total, 2);
        
        // Update database size
        document.getElementById('databaseSize').textContent = 
            formatBytes(stats.database_size);
        
    } catch (error) {
        console.error('Error loading system info:', error);
        showError('Failed to load system information');
    }
}

// Load backups
async function loadBackups() {
    try {
        const response = await fetch('/api/admin/backups', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to load backups');
        
        const backups = await response.json();
        
        // Update last backup time
        if (backups.length > 0) {
            document.getElementById('lastBackup').textContent = 
                new Date(backups[0].created_at * 1000).toLocaleString();
        }
        
        // Update backups table
        const tbody = document.getElementById('backupsTableBody');
        tbody.innerHTML = '';
        
        backups.forEach(backup => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <div class="flex-shrink-0 h-10 w-10 flex items-center justify-center">
                            <i class="fas fa-file-archive text-gray-400 text-2xl"></i>
                        </div>
                        <div class="ml-4">
                            <div class="text-sm font-medium text-gray-900">
                                ${backup.filename}
                            </div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${formatBytes(backup.size)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${new Date(backup.created_at * 1000).toLocaleString()}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onclick="downloadBackup('${backup.filename}')" 
                            class="text-blue-600 hover:text-blue-900 mr-3">
                        Download
                    </button>
                    <button onclick="deleteBackup('${backup.filename}')" 
                            class="text-red-600 hover:text-red-900">
                        Delete
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Update restore modal select
        const select = document.getElementById('backupSelect');
        select.innerHTML = '';
        
        backups.forEach(backup => {
            const option = document.createElement('option');
            option.value = backup.filename;
            option.textContent = `${backup.filename} (${formatBytes(backup.size)})`;
            select.appendChild(option);
        });
        
    } catch (error) {
        console.error('Error loading backups:', error);
        showError('Failed to load backups');
    }
}

// Create new backup
async function createBackup() {
    try {
        const response = await fetch('/api/admin/backups', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to create backup');
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('Backup created successfully');
            loadBackups();
            loadSystemInfo();
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('Error creating backup:', error);
        showError('Failed to create backup');
    }
}

// Restore backup
async function restoreBackup() {
    const backup_file = document.getElementById('backupSelect').value;
    
    if (!backup_file) {
        showError('Please select a backup to restore');
        return;
    }
    
    if (!confirm('Are you sure you want to restore this backup? All current data will be replaced.')) {
        return;
    }
    
    try {
        const response = await fetch('/api/admin/backups/restore', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ backup_file })
        });
        
        if (!response.ok) throw new Error('Failed to restore backup');
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('System restored successfully');
            closeRestoreModal();
            loadSystemInfo();
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('Error restoring backup:', error);
        showError('Failed to restore backup');
    }
}

// Delete backup
async function deleteBackup(filename) {
    if (!confirm('Are you sure you want to delete this backup?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/backups/${encodeURIComponent(filename)}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to delete backup');
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('Backup deleted successfully');
            loadBackups();
            loadSystemInfo();
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('Error deleting backup:', error);
        showError('Failed to delete backup');
    }
}

// Download backup
function downloadBackup(filename) {
    const token = localStorage.getItem('admin_token');
    const url = `/api/admin/backups/${encodeURIComponent(filename)}/download`;
    
    // Create hidden form for download
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = url;
    
    const tokenInput = document.createElement('input');
    tokenInput.type = 'hidden';
    tokenInput.name = 'token';
    tokenInput.value = token;
    
    form.appendChild(tokenInput);
    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
}

// Show restore modal
function showRestoreModal() {
    document.getElementById('restoreModal').classList.remove('hidden');
}

// Close restore modal
function closeRestoreModal() {
    document.getElementById('restoreModal').classList.add('hidden');
}

// Format bytes to human readable size
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Show error message
function showError(message) {
    // Implementation depends on your UI design
    alert(message);
}

// Show success message
function showSuccess(message) {
    // Implementation depends on your UI design
    alert(message);
}
