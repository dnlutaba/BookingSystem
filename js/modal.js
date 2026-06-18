// Modal functionality
let modal = null;
let closeBtn = null;
let returnUrl = '';

document.addEventListener('DOMContentLoaded', function() {
    modal = document.getElementById('loginModal');
    closeBtn = modal.querySelector('.close');
    
    // Close modal when clicking the X
    closeBtn.onclick = function() {
        modal.style.display = "none";
    }

    // Close modal when clicking outside
    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    }

    // Add auth check to all booking buttons
    document.querySelectorAll('.btn-book, .btn-reserve').forEach(btn => {
        btn.addEventListener('click', async function(e) {
            e.preventDefault();
            const isAuthenticated = await checkAuthStatus();
            
            if (!isAuthenticated) {
                showLoginModal(this.href);
            } else {
                window.location.href = this.href;
            }
        });
    });
});

// Function to show login modal
function showLoginModal(redirectUrl = '') {
    modal.style.display = "block";
    returnUrl = redirectUrl;
}

// Handle login form submission
async function handleModalLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('modalEmail').value;
    const password = document.getElementById('modalPassword').value;
    const rememberMe = document.getElementById('modalRememberMe').checked;
    
    try {
        const response = await fetch('/BookingSystem/api/auth/login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password, remember_me: rememberMe })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }
        
        // Store token
        localStorage.setItem('token', data.token);
        
        // Redirect to return URL or refresh page
        if (returnUrl) {
            window.location.href = returnUrl;
        } else {
            window.location.reload();
        }
        
    } catch (error) {
        const errorMessage = document.getElementById('loginError');
        errorMessage.textContent = error.message;
        errorMessage.classList.add('show');
    }
}

// Check auth status
async function checkAuthStatus() {
    const token = localStorage.getItem('token');
    if (!token) {
        return false;
    }
    
    try {
        const response = await fetch('/BookingSystem/api/auth/verify.php', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Authentication failed');
        }
        
        return true;
        
    } catch (error) {
        console.error('Auth error:', error);
        localStorage.removeItem('token');
        return false;
    }
}
