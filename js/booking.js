// Check availability
async function checkAvailability(roomType, checkIn, checkOut) {
    try {
        const response = await fetch('/api/check_availability.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ roomType, checkIn, checkOut })
        });
        return await response.json();
    } catch (error) {
        console.error('Error checking availability:', error);
        return { available: false, message: 'Error checking availability' };
    }
}

// Process booking
async function processBooking(bookingData) {
    try {
        const response = await fetch('/api/process_booking.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookingData)
        });
        return await response.json();
    } catch (error) {
        console.error('Error processing booking:', error);
        return { success: false, message: 'Error processing booking' };
    }
}

// Room prices
const ROOM_PRICES = {
    standard: 199,
    deluxe: 299,
    suite: 399
};

// Tax rate (in decimal)
const TAX_RATE = 0.12;

function calculatePrices(checkin, checkout, selectedRoom) {
    // Calculate number of nights
    const checkInDate = new Date(checkin);
    const checkOutDate = new Date(checkout);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    
    // Get room price
    const roomType = selectedRoom.dataset.roomType;
    const pricePerNight = ROOM_PRICES[roomType];
    
    // Calculate totals
    const roomRate = pricePerNight * nights;
    const taxes = roomRate * TAX_RATE;
    const total = roomRate + taxes;
    
    // Update summary
    document.getElementById('summary-nights').textContent = nights;
    document.getElementById('summary-room-rate').textContent = `$${roomRate.toFixed(2)}`;
    document.getElementById('summary-taxes').textContent = `$${taxes.toFixed(2)}`;
    document.getElementById('summary-total').textContent = `$${total.toFixed(2)}`;
}

function handleBookingSubmission(e) {
    e.preventDefault();
    
    // Validate all required fields
    const requiredFields = document.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value) {
            isValid = false;
            field.classList.add('error');
        } else {
            field.classList.remove('error');
        }
    });
    
    // Validate dates
    const checkin = new Date(document.getElementById('check-in').value);
    const checkout = new Date(document.getElementById('check-out').value);
    
    if (checkout <= checkin) {
        alert('Check-out date must be after check-in date');
        return;
    }
    
    // Validate credit card
    const cardNumber = document.getElementById('card-number').value;
    const cvv = document.getElementById('cvv').value;
    const expiry = document.getElementById('expiry').value;
    
    if (!validateCreditCard(cardNumber) || !validateCVV(cvv) || !validateExpiry(expiry)) {
        alert('Please check your payment details');
        return;
    }
    
    if (!isValid) {
        alert('Please fill in all required fields');
        return;
    }
    
    // If everything is valid, submit the booking
    submitBooking();
}

function validateCreditCard(number) {
    return number.length === 16 && /^\d+$/.test(number);
}

function validateCVV(cvv) {
    return cvv.length === 3 && /^\d+$/.test(cvv);
}

function validateExpiry(expiry) {
    const regex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
    if (!regex.test(expiry)) return false;
    
    const [month, year] = expiry.split('/');
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;
    
    return (parseInt(year) > currentYear) || 
           (parseInt(year) === currentYear && parseInt(month) >= currentMonth);
}

function submitBooking() {
    // Collect all form data
    const bookingData = {
        checkin: document.getElementById('check-in').value,
        checkout: document.getElementById('check-out').value,
        guests: document.getElementById('guests').value,
        roomType: document.querySelector('.room-option.selected').dataset.roomType,
        guestInfo: {
            name: document.getElementById('full-name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            specialRequests: document.getElementById('special-requests').value
        },
        payment: {
            cardHolder: document.getElementById('card-holder').value,
            // Don't send full card details in production!
            cardNumber: '****' + document.getElementById('card-number').value.slice(-4)
        }
    };
    
    // In a real application, you would send this to your server
    console.log('Booking submitted:', bookingData);
    
    // Show success message
    alert('Booking successful! You will receive a confirmation email shortly.');
    
    // Redirect to confirmation page
    window.location.href = '/confirmation.html';
}

// Add input formatting for credit card fields
document.getElementById('expiry').addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.slice(0,2) + '/' + value.slice(2,4);
    }
    e.target.value = value;
});

document.getElementById('card-number').addEventListener('input', function(e) {
    e.target.value = e.target.value.replace(/\D/g, '');
});

document.getElementById('cvv').addEventListener('input', function(e) {
    e.target.value = e.target.value.replace(/\D/g, '');
});

// Initialize AOS animations
document.addEventListener('DOMContentLoaded', () => {
    AOS.init({
        duration: 800,
        offset: 100,
        once: true
    });
});

// Add loading state handler
function setLoadingState(isLoading) {
    const button = document.querySelector('.submit-booking');
    if (isLoading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// Enhanced form validation
function showError(element, message) {
    const formGroup = element.closest('.form-group');
    formGroup.classList.add('error');
    
    const errorMessage = document.createElement('div');
    errorMessage.className = 'error-message';
    errorMessage.textContent = message;
    
    const existing = formGroup.querySelector('.error-message');
    if (existing) existing.remove();
    
    formGroup.appendChild(errorMessage);
}

function clearError(element) {
    const formGroup = element.closest('.form-group');
    formGroup.classList.remove('error');
    const errorMessage = formGroup.querySelector('.error-message');
    if (errorMessage) errorMessage.remove();
}

// Add success message
function showSuccessMessage(message) {
    const successMessage = document.createElement('div');
    successMessage.className = 'success-message';
    successMessage.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
        </svg>
        ${message}
    `;
    
    const container = document.querySelector('.booking-container');
    container.insertBefore(successMessage, container.firstChild);
    
    setTimeout(() => {
        successMessage.remove();
    }, 5000);
} 