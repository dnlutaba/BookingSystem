// Auth state management
let currentUser = null;

// Check if user is logged in
async function checkAuthStatus() {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) {
        updateUIForGuest();
        return false;
    }
    
    try {
        const response = await fetch('/BookingSystem/api/auth/verify.php', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Token invalid');
        }
        
        const data = await response.json();
        currentUser = data.user;
        updateUIForUser();
        return true;
        
    } catch (error) {
        console.error('Auth error:', error);
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
        updateUIForGuest();
        return false;
    }
}

// Update UI for logged-in user
function updateUIForUser() {
    const guestLinks = document.querySelector('.guest-links');
    const userProfile = document.querySelector('.user-profile');
    const profileName = document.querySelector('.profile-name');
    
    if (guestLinks && userProfile && profileName) {
        guestLinks.classList.add('hidden');
        userProfile.classList.remove('hidden');
        profileName.textContent = currentUser.name || 'User';
    }
}

// Update UI for guest
function updateUIForGuest() {
    const guestLinks = document.querySelector('.guest-links');
    const userProfile = document.querySelector('.user-profile');
    
    if (guestLinks && userProfile) {
        guestLinks.classList.remove('hidden');
        userProfile.classList.add('hidden');
    }
}

// Handle login form submission
async function handleModalLogin(event) {
    event.preventDefault();
    
    // Get form elements
    const form = event.target;
    const email = document.getElementById('modalEmail').value;
    const password = document.getElementById('modalPassword').value;
    const rememberMe = document.getElementById('modalRememberMe').checked;
    const errorMessage = document.getElementById('loginError');
    const loginButton = document.querySelector('#loginButton');
    const buttonText = loginButton.querySelector('.button-text');
    const buttonLoader = loginButton.querySelector('.button-loader');
    
    // Clear previous error
    errorMessage.textContent = '';
    errorMessage.style.display = 'none';
    
    // Show loading state
    loginButton.disabled = true;
    buttonText.style.opacity = '0';
    buttonLoader.classList.remove('hidden');
    
    try {
        const response = await fetch('/BookingSystem/api/auth/login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                email, 
                password, 
                remember_me: rememberMe 
            })
        });
        
        // Try to parse response as JSON
        let data;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            console.error('Received non-JSON response:', text);
            throw new Error('Server returned invalid response format');
        }
        
        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }
        
        // Store token and user data
        if (rememberMe) {
            localStorage.setItem('token', data.token);
            sessionStorage.removeItem('token');
        } else {
            sessionStorage.setItem('token', data.token);
            localStorage.removeItem('token');
        }
        currentUser = data.user;
        
        // Show success message
        errorMessage.textContent = 'Login successful! Redirecting...';
        errorMessage.style.backgroundColor = '#dcfce7';
        errorMessage.style.borderColor = '#22c55e';
        errorMessage.style.color = '#166534';
        errorMessage.style.display = 'block';
        
        // Close modal and update UI after a short delay
        setTimeout(() => {
            // Get return URL from query parameters
            const params = new URLSearchParams(window.location.search);
            const returnUrl = params.get('returnUrl');
            
            // Redirect to return URL or home page
            window.location.href = returnUrl || '/BookingSystem/index.html';
        }, 1500);
        
    } catch (error) {
        console.error('Login error:', error);
        errorMessage.textContent = error.message || 'An error occurred during login';
        errorMessage.style.backgroundColor = '#fee2e2';
        errorMessage.style.borderColor = '#ef4444';
        errorMessage.style.color = '#b91c1c';
        errorMessage.style.display = 'block';
        
    } finally {
        // Reset button state
        loginButton.disabled = false;
        buttonText.style.opacity = '1';
        buttonLoader.classList.add('hidden');
    }
}

// Handle logout
async function logout() {
    try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (token) {
            await fetch('/BookingSystem/api/auth/logout.php', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
        }
    } catch (error) {
        console.error('Logout error:', error);
    }
    
    // Clear storage and update UI
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    currentUser = null;
    updateUIForGuest();
    
    // Redirect to home page if not already there
    if (window.location.pathname !== '/BookingSystem/index.html') {
        window.location.href = '/BookingSystem/index.html';
    }
}

// Initialize UI elements and event listeners
function initializeAuthUI() {
    // Password visibility toggle
    const togglePassword = document.querySelector('.toggle-password');
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const passwordInput = document.getElementById('modalPassword');
            const icon = this.querySelector('i');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }

    // Form validation
    const loginForm = document.getElementById('loginModalForm');
    if (loginForm) {
        const emailInput = document.getElementById('modalEmail');
        const passwordInput = document.getElementById('modalPassword');

        emailInput.addEventListener('input', validateEmail);
        passwordInput.addEventListener('input', validatePassword);
    }
}

// Email validation
function validateEmail() {
    const email = document.getElementById('modalEmail');
    const errorDiv = email.parentElement.querySelector('.input-error');
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!email.value) {
        showError(email, errorDiv, 'Email is required');
        return false;
    } else if (!emailRegex.test(email.value)) {
        showError(email, errorDiv, 'Please enter a valid email address');
        return false;
    } else {
        clearError(email, errorDiv);
        return true;
    }
}

// Password validation
function validatePassword() {
    const password = document.getElementById('modalPassword');
    const errorDiv = password.parentElement.querySelector('.input-error');

    if (!password.value) {
        showError(password, errorDiv, 'Password is required');
        return false;
    } else {
        clearError(password, errorDiv);
        return true;
    }
}

// Show error message
function showError(input, errorDiv, message) {
    input.classList.add('error');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

// Clear error message
function clearError(input, errorDiv) {
    input.classList.remove('error');
    errorDiv.style.display = 'none';
}

// Initialize auth state on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    initializeAuthUI();
});
