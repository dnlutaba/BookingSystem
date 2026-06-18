// Room cards are rendered from live API data instead of hand-authored HTML
// so listings can't drift from what's actually in the database.
let roomsById = {};

const ROOM_TAGS = { suite: 'Premium', deluxe: 'Comfort', standard: 'Classic' };
const FALLBACK_IMAGES = {
    suite: 'images/rooms/Royale design bedroom.jpeg',
    deluxe: 'images/rooms/Hotel St John Island, Singapore by INSIDE MONACO.jpeg',
    standard: 'images/rooms/standard-room.jpg'
};

function formatPrice(amount) {
    return `K${Math.round(Number(amount)).toLocaleString()}`;
}

function getSeasonalRate(room, seasonName) {
    const multiplier = room.seasonal_prices && room.seasonal_prices[seasonName];
    if (!multiplier) return null;
    return Number(room.base_price) * multiplier;
}

async function fetchRooms() {
    try {
        const response = await fetch('/BookingSystem/api/rooms');
        const result = await response.json();
        if (response.ok && result.status === 'success') {
            return result.data;
        }
    } catch (error) {
        console.error('Error loading rooms:', error);
    }
    return [];
}

function buildRoomCard(room) {
    const card = document.createElement('div');
    card.className = 'room-card';
    card.dataset.category = room.room_type;
    card.dataset.price = room.base_price;
    card.dataset.roomId = room.id;

    const image = room.image_url || FALLBACK_IMAGES[room.room_type] || 'images/rooms/standard-room.jpg';
    const tag = ROOM_TAGS[room.room_type] || 'Room';
    const peakRate = getSeasonalRate(room, 'Peak Season');
    const offPeakRate = getSeasonalRate(room, 'Off-Peak Season');
    const amenities = room.amenities || [];

    card.innerHTML = `
        <div class="room-image">
            <img src="${image}" alt="${room.room_name}">
            <div class="room-tag">${tag}</div>
            <div class="room-overlay">
                <button class="view-details-btn">
                    View Details
                    <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        </div>
        <div class="room-details">
            <h3>${room.room_name}</h3>
            <div class="room-features">
                <span><i class="fas fa-ruler-combined"></i> ${room.size_sqm ? room.size_sqm + 'm²' : 'N/A'}</span>
                <span><i class="fas fa-users"></i> Up to ${room.capacity} Guests</span>
                ${amenities.slice(0, 2).map(a => `<span><i class="fas fa-check"></i> ${a}</span>`).join('')}
            </div>
            <p class="room-description">${room.description || ''}</p>
            <div class="room-price">
                <span class="price">${formatPrice(room.base_price)}</span>
                <span class="per-night">per night</span>
            </div>
            <div class="seasonal-rates">
                ${peakRate ? `<span class="peak">Peak: ${formatPrice(peakRate)}</span>` : ''}
                ${offPeakRate ? `<span class="off-peak">Off-Peak: ${formatPrice(offPeakRate)}</span>` : ''}
            </div>
            <div class="room-actions">
                <button class="btn-details">View Details</button>
                <a href="booking.html?room=${room.room_type}" class="btn-book">Book Now</a>
            </div>
        </div>
    `;

    return card;
}

function renderRooms(rooms) {
    const grid = document.querySelector('.rooms-grid');
    grid.innerHTML = '';
    roomsById = {};

    rooms.forEach(room => {
        roomsById[room.id] = room;
        grid.appendChild(buildRoomCard(room));
    });
}

function openRoomModal(room) {
    const modal = document.getElementById('roomModal');

    document.querySelector('.modal-title').textContent = room.room_name;

    const image = room.image_url || FALLBACK_IMAGES[room.room_type] || 'images/rooms/standard-room.jpg';
    document.getElementById('modalMainImage').src = image;
    document.querySelector('.thumbnail-strip').innerHTML = '';

    document.querySelector('.modal-features').innerHTML = `
        <div class="feature"><i class="fas fa-ruler-combined"></i><span>${room.size_sqm ? room.size_sqm + 'm²' : 'N/A'}</span></div>
        <div class="feature"><i class="fas fa-users"></i><span>Up to ${room.capacity} Guests</span></div>
    `;

    document.querySelector('.modal-description').textContent = room.description || '';

    const amenities = room.amenities || [];
    document.querySelector('.amenities-list').innerHTML = amenities.map(amenity => `
        <li><i class="fas fa-check"></i> ${amenity}</li>
    `).join('');

    const peakRate = getSeasonalRate(room, 'Peak Season');
    const offPeakRate = getSeasonalRate(room, 'Off-Peak Season');
    document.querySelector('.modal-pricing').innerHTML = `
        <h3>Pricing</h3>
        <div class="price-display">
            <span class="amount">${formatPrice(room.base_price)}</span>
            <span class="period">per night</span>
        </div>
        ${peakRate || offPeakRate ? `<div class="seasonal-rates">
            ${peakRate ? `<span class="peak">Peak: ${formatPrice(peakRate)}</span>` : ''}
            ${offPeakRate ? `<span class="off-peak">Off-Peak: ${formatPrice(offPeakRate)}</span>` : ''}
        </div>` : ''}
    `;

    document.querySelector('.btn-book-modal').href = `booking.html?room=${room.room_type}`;

    modal.style.display = 'block';
}

function closeRoomModal() {
    document.getElementById('roomModal').style.display = 'none';
}

async function initRoomsPage() {
    const rooms = await fetchRooms();
    renderRooms(rooms);

    const filterButtons = document.querySelectorAll('.filter-btn');
    const roomCards = document.querySelectorAll('.room-card');
    const priceMin = document.getElementById('priceMin');
    const priceMax = document.getElementById('priceMax');
    const minPriceInput = document.getElementById('minPrice');
    const maxPriceInput = document.getElementById('maxPrice');
    const sortButtons = document.querySelectorAll('.sort-btn');
    const noResults = document.querySelector('.no-results');
    const loadingSpinner = document.querySelector('.loading-spinner');

    updateCategoryCounters();

    function filterRooms() {
        const selectedCategory = document.querySelector('.filter-btn.active').dataset.category;
        const minPrice = parseInt(minPriceInput.value);
        const maxPrice = parseInt(maxPriceInput.value);
        let visibleCount = 0;

        loadingSpinner.style.display = 'block';

        roomCards.forEach(card => {
            const price = parseInt(card.dataset.price);
            const shouldShow = (selectedCategory === 'all' || card.dataset.category === selectedCategory)
                             && price >= minPrice
                             && price <= maxPrice;

            if (shouldShow) {
                card.classList.add('filtering');
                setTimeout(() => {
                    card.style.display = 'block';
                    card.classList.remove('filtering');
                    visibleCount++;
                }, 300);
            } else {
                card.classList.add('filtering');
                setTimeout(() => {
                    card.style.display = 'none';
                    card.classList.remove('filtering');
                }, 300);
            }
        });

        setTimeout(() => {
            loadingSpinner.style.display = 'none';
            noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        }, 600);
    }

    function updateCategoryCounters() {
        const categories = ['all', 'suite', 'deluxe', 'standard'];
        categories.forEach(category => {
            const button = document.querySelector(`.filter-btn[data-category="${category}"]`);
            const count = category === 'all'
                ? roomCards.length
                : document.querySelectorAll(`.room-card[data-category="${category}"]`).length;
            button.querySelector('.count').textContent = count;
        });
    }

    function sortRooms(sortType) {
        const roomsArray = Array.from(roomCards);
        roomsArray.sort((a, b) => {
            const priceA = parseInt(a.dataset.price);
            const priceB = parseInt(b.dataset.price);
            return sortType === 'price-low' ? priceA - priceB : priceB - priceA;
        });

        const container = document.querySelector('.rooms-grid');
        roomsArray.forEach(card => {
            card.classList.add('filtering');
            setTimeout(() => {
                container.appendChild(card);
                card.classList.remove('filtering');
            }, 300);
        });
    }

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            filterRooms();
        });
    });

    [priceMin, priceMax, minPriceInput, maxPriceInput].forEach(input => {
        input.addEventListener('input', (e) => {
            const value = e.target.value;
            if (e.target === priceMin || e.target === minPriceInput) {
                minPriceInput.value = value;
                priceMin.value = value;
            } else {
                maxPriceInput.value = value;
                priceMax.value = value;
            }
            filterRooms();
        });
    });

    sortButtons.forEach(button => {
        button.addEventListener('click', () => {
            sortButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            sortRooms(button.dataset.sort);
        });
    });

    document.querySelector('.rooms-grid').addEventListener('click', (e) => {
        const trigger = e.target.closest('.view-details-btn, .btn-details');
        if (!trigger) return;
        const card = trigger.closest('.room-card');
        const room = roomsById[card.dataset.roomId];
        if (room) openRoomModal(room);
    });

    document.querySelector('.close-modal').addEventListener('click', closeRoomModal);
    document.getElementById('roomModal').addEventListener('click', (e) => {
        if (e.target.id === 'roomModal') closeRoomModal();
    });

    filterRooms();
}

document.addEventListener('DOMContentLoaded', initRoomsPage);
