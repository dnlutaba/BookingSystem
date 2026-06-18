document.addEventListener('DOMContentLoaded', function() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const roomCards = document.querySelectorAll('.room-card');
    const priceMin = document.getElementById('priceMin');
    const priceMax = document.getElementById('priceMax');
    const minPriceInput = document.getElementById('minPrice');
    const maxPriceInput = document.getElementById('maxPrice');
    const sortButtons = document.querySelectorAll('.sort-btn');
    const noResults = document.querySelector('.no-results');
    const loadingSpinner = document.querySelector('.loading-spinner');

    // Initialize counters
    updateCategoryCounters();

    // Filter function
    function filterRooms() {
        const selectedCategory = document.querySelector('.filter-btn.active').dataset.category;
        const minPrice = parseInt(minPriceInput.value);
        const maxPrice = parseInt(maxPriceInput.value);
        let visibleCount = 0;

        // Show loading spinner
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

        // Hide loading spinner and show/hide no results message
        setTimeout(() => {
            loadingSpinner.style.display = 'none';
            noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        }, 600);
    }

    // Update category counters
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

    // Sort rooms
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

    // Event Listeners
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            filterRooms();
        });
    });

    // Price range slider events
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

    // Sort button events
    sortButtons.forEach(button => {
        button.addEventListener('click', () => {
            sortButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            sortRooms(button.dataset.sort);
        });
    });

    // Initial filter
    filterRooms();
});

function populateModal(room) {
    // Populate modal title
    document.querySelector('.modal-title').textContent = room.title;
    
    // Populate gallery
    const mainImage = document.getElementById('modalMainImage');
    mainImage.src = room.images[0];
    
    // Create thumbnails
    const thumbnailStrip = document.querySelector('.thumbnail-strip');
    thumbnailStrip.innerHTML = '';
    room.images.forEach((img, index) => {
        const thumb = document.createElement('img');
        thumb.src = img;
        thumb.classList.add('thumbnail');
        if (index === 0) thumb.classList.add('active');
        thumb.addEventListener('click', () => {
            updateMainImage(img);
            document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
        });
        thumbnailStrip.appendChild(thumb);
    });
    
    // Populate features
    const featuresContainer = document.querySelector('.modal-features');
    featuresContainer.innerHTML = room.features.map(feature => `
        <div class="feature">
            <i class="${feature.icon}"></i>
            <span>${feature.text}</span>
        </div>
    `).join('');
    
    // Populate amenities
    const amenitiesList = document.querySelector('.amenities-list');
    amenitiesList.innerHTML = room.amenities.map(amenity => `
        <li><i class="fas fa-check"></i> ${amenity}</li>
    `).join('');
    
    // Populate pricing
    document.querySelector('.modal-pricing').innerHTML = `
        <h3>Pricing</h3>
        <div class="price-display">
            <span class="amount">$${room.price}</span>
            <span class="period">per night</span>
        </div>
    `;
}

function updateMainImage(src) {
    const mainImage = document.getElementById('modalMainImage');
    mainImage.src = src;
}

function getCurrentRoom() {
    const title = document.querySelector('.modal-title').textContent;
    return Object.values(roomData).find(room => room.title === title);
} 