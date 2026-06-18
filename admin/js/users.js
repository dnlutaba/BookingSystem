// Global variables
let currentPage = 1;
let totalPages = 1;
let usersPerPage = 10;
let currentFilters = {
    search: '',
    role: '',
    status: '',
    sort: 'created_at'
};

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    loadUsers();
    
    // Add event listeners for filters
    document.getElementById('searchInput').addEventListener('input', debounce(function(e) {
        currentFilters.search = e.target.value;
        loadUsers();
    }, 300));
    
    document.getElementById('roleFilter').addEventListener('change', function(e) {
        currentFilters.role = e.target.value;
        loadUsers();
    });
    
    document.getElementById('statusFilter').addEventListener('change', function(e) {
        currentFilters.status = e.target.value;
        loadUsers();
    });
    
    document.getElementById('sortBy').addEventListener('change', function(e) {
        currentFilters.sort = e.target.value;
        loadUsers();
    });
});

// Load users with current filters and pagination
async function loadUsers() {
    try {
        const queryParams = new URLSearchParams({
            page: currentPage,
            limit: usersPerPage,
            ...currentFilters
        });
        
        const response = await fetch(`/api/admin/users?${queryParams}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to load users');
        
        const data = await response.json();
        displayUsers(data.users);
        updatePagination(data.pagination);
        
    } catch (error) {
        console.error('Error loading users:', error);
        showError('Failed to load users');
    }
}

// Display users in table
function displayUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <div class="flex-shrink-0 h-10 w-10">
                        <div class="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                            <span class="text-lg font-medium text-white">
                                ${user.first_name[0]}${user.last_name[0]}
                            </span>
                        </div>
                    </div>
                    <div class="ml-4">
                        <div class="text-sm font-medium text-gray-900">
                            ${user.first_name} ${user.last_name}
                        </div>
                        <div class="text-sm text-gray-500">
                            ${user.email}
                        </div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${user.is_admin ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}">
                    ${user.is_admin ? 'Admin' : 'User'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                    ${user.is_active ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                ${new Date(user.last_login || user.created_at).toLocaleString()}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button onclick="editUser(${user.id})" class="text-indigo-600 hover:text-indigo-900 mr-3">
                    Edit
                </button>
                <button onclick="deleteUser(${user.id})" class="text-red-600 hover:text-red-900">
                    Delete
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Update pagination controls
function updatePagination(pagination) {
    totalPages = Math.ceil(pagination.total / usersPerPage);
    
    document.getElementById('startRange').textContent = ((currentPage - 1) * usersPerPage) + 1;
    document.getElementById('endRange').textContent = Math.min(currentPage * usersPerPage, pagination.total);
    document.getElementById('totalUsers').textContent = pagination.total;
    
    const paginationNumbers = document.getElementById('paginationNumbers');
    paginationNumbers.innerHTML = '';
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            const button = document.createElement('button');
            button.className = `relative inline-flex items-center px-4 py-2 border text-sm font-medium
                ${i === currentPage ? 'bg-blue-50 border-blue-500 text-blue-600' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`;
            button.textContent = i;
            button.onclick = () => goToPage(i);
            paginationNumbers.appendChild(button);
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            const dots = document.createElement('span');
            dots.className = 'relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700';
            dots.textContent = '...';
            paginationNumbers.appendChild(dots);
        }
    }
}

// Show add user modal
function showAddUserModal() {
    document.getElementById('modalTitle').textContent = 'Add New User';
    document.getElementById('userId').value = '';
    document.getElementById('userForm').reset();
    document.getElementById('userModal').classList.remove('hidden');
}

// Show edit user modal
async function editUser(userId) {
    try {
        const response = await fetch(`/api/admin/users/${userId}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to load user');
        
        const user = await response.json();
        
        document.getElementById('modalTitle').textContent = 'Edit User';
        document.getElementById('userId').value = user.id;
        document.getElementById('firstName').value = user.first_name;
        document.getElementById('lastName').value = user.last_name;
        document.getElementById('email').value = user.email;
        document.getElementById('phone').value = user.phone || '';
        document.getElementById('role').value = user.is_admin ? 'admin' : 'user';
        document.getElementById('status').value = user.is_active ? 'active' : 'inactive';
        
        document.getElementById('userModal').classList.remove('hidden');
        
    } catch (error) {
        console.error('Error loading user:', error);
        showError('Failed to load user details');
    }
}

// Save user (create or update)
async function saveUser(event) {
    event.preventDefault();
    
    const userId = document.getElementById('userId').value;
    const userData = {
        first_name: document.getElementById('firstName').value,
        last_name: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        is_admin: document.getElementById('role').value === 'admin',
        is_active: document.getElementById('status').value === 'active'
    };
    
    try {
        const response = await fetch(`/api/admin/users${userId ? `/${userId}` : ''}`, {
            method: userId ? 'PUT' : 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        if (!response.ok) throw new Error('Failed to save user');
        
        closeUserModal();
        loadUsers();
        showSuccess(`User successfully ${userId ? 'updated' : 'created'}`);
        
    } catch (error) {
        console.error('Error saving user:', error);
        showError('Failed to save user');
    }
}

// Delete user
async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
        const response = await fetch(`/api/admin/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to delete user');
        
        loadUsers();
        showSuccess('User successfully deleted');
        
    } catch (error) {
        console.error('Error deleting user:', error);
        showError('Failed to delete user');
    }
}

// Close user modal
function closeUserModal() {
    document.getElementById('userModal').classList.add('hidden');
}

// Pagination functions
function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        loadUsers();
    }
}

function nextPage() {
    if (currentPage < totalPages) {
        currentPage++;
        loadUsers();
    }
}

function goToPage(page) {
    currentPage = page;
    loadUsers();
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showError(message) {
    // Implementation depends on your UI design
    alert(message);
}

function showSuccess(message) {
    // Implementation depends on your UI design
    alert(message);
}
