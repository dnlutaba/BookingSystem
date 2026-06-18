// Rooms loaded from the API, used to resolve a selected room card to a real room_id and price
let availableRooms = [];

async function loadAvailableRooms() {
    try {
        const response = await fetch('/BookingSystem/api/rooms');
        const result = await response.json();
        if (response.ok && result.status === 'success') {
            availableRooms = result.data;
        }
    } catch (error) {
        console.error('Error loading rooms:', error);
    }
}

function findRoomByType(roomType) {
    return availableRooms.find(room => room.room_type === roomType);
}

// Submit a booking to the API
async function processBooking(bookingData, token) {
    try {
        const headers = { 'Content-Type': 'application/json' };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch('/BookingSystem/api/bookings', {
            method: 'POST',
            headers,
            body: JSON.stringify(bookingData)
        });

        const result = await response.json();

        if (!response.ok || result.status !== 'success') {
            return { success: false, message: result.message || 'Error processing booking' };
        }

        return { success: true, booking: result.data };
    } catch (error) {
        console.error('Error processing booking:', error);
        return { success: false, message: 'Error processing booking' };
    }
}

function calculatePrices(checkin, checkout, selectedRoom) {
    // Calculate number of nights
    const checkInDate = new Date(checkin);
    const checkOutDate = new Date(checkout);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

    const roomType = selectedRoom.dataset.roomType;
    const room = findRoomByType(roomType);
    const pricePerNight = room ? parseFloat(room.base_price) : 0;

    // The server is the source of truth for the final price (it also applies
    // seasonal multipliers) - this is an estimate shown before submission.
    const roomRate = pricePerNight * nights;

    document.getElementById('summary-nights').textContent = nights;
    document.getElementById('summary-room-rate').textContent = `$${roomRate.toFixed(2)}`;
    document.getElementById('summary-taxes').textContent = '$0.00';
    document.getElementById('summary-total').textContent = `$${roomRate.toFixed(2)}`;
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

    const selectedRoom = document.querySelector('.room-option.selected');
    if (!selectedRoom) {
        alert('Please select a room');
        return;
    }

    if (!isValid) {
        alert('Please fill in all required fields');
        return;
    }

    submitBooking(selectedRoom);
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

async function submitBooking(selectedRoom) {
    const room = findRoomByType(selectedRoom.dataset.roomType);
    if (!room) {
        alert('Selected room is unavailable. Please choose another room.');
        return;
    }

    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    const bookingData = {
        room_id: room.id,
        check_in_date: document.getElementById('check-in').value,
        check_out_date: document.getElementById('check-out').value,
        num_guests: parseInt(document.getElementById('guests').value, 10),
        special_requests: document.getElementById('special-requests').value
    };

    if (!token) {
        bookingData.guest_name = document.getElementById('full-name').value;
        bookingData.guest_email = document.getElementById('email').value;
        bookingData.guest_phone = document.getElementById('phone').value;
    }

    setLoadingState(true);

    const result = await processBooking(bookingData, token);

    setLoadingState(false);

    if (!result.success) {
        alert(result.message || 'Booking failed. Please try again.');
        return;
    }

    showSuccessMessage('Booking successful! You will receive a confirmation email shortly.');

    setTimeout(() => {
        window.location.href = '/BookingSystem/index.html';
    }, 2500);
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

// Initialize AOS animations and room data
document.addEventListener('DOMContentLoaded', () => {
    AOS.init({
        duration: 800,
        offset: 100,
        once: true
    });
    loadAvailableRooms();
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
