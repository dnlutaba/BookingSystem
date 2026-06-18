document.addEventListener('DOMContentLoaded', function() {
    // Menu Tabs
    const menuTabs = document.querySelectorAll('.menu-tab');
    const menuSections = document.querySelectorAll('.menu-section');

    menuTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs
            menuTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            tab.classList.add('active');
            
            // Hide all menu sections
            menuSections.forEach(section => {
                section.classList.remove('active');
                section.style.display = 'none';
            });
            
            // Show selected menu section
            const targetMenu = document.getElementById(tab.dataset.menu);
            targetMenu.classList.add('active');
            targetMenu.style.display = 'block';
        });
    });

    // Testimonials Slider
    let currentSlide = 0;
    const testimonials = document.querySelectorAll('.testimonial');
    const totalSlides = testimonials.length;

    function showSlide(index) {
        testimonials.forEach(testimonial => {
            testimonial.style.display = 'none';
        });
        testimonials[index].style.display = 'block';
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % totalSlides;
        showSlide(currentSlide);
    }

    // Auto advance slides every 5 seconds
    setInterval(nextSlide, 5000);

    // Initialize first slide
    showSlide(currentSlide);

    // Reservation Form Handling
    const reservationForm = document.querySelector('.reservation-form form');
    if (reservationForm) {
        reservationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // Add your form submission logic here
            alert('Thank you for your reservation request. We will contact you shortly.');
        });
    }

    // Wine Quiz Functionality
    const startQuiz = document.getElementById('startQuiz');
    const quizQuestions = document.querySelector('.quiz-questions');
    const quizStart = document.querySelector('.quiz-start');
    const quizResult = document.querySelector('.quiz-result');
    const questions = document.querySelectorAll('.question');
    const restartQuiz = document.querySelector('.btn-restart-quiz');
    
    let currentQuestion = 1;
    let answers = {};

    startQuiz.addEventListener('click', () => {
        quizStart.style.display = 'none';
        quizQuestions.style.display = 'block';
        showQuestion(1);
    });

    function showQuestion(questionNumber) {
        questions.forEach(q => q.style.display = 'none');
        document.querySelector(`[data-question="${questionNumber}"]`).style.display = 'block';
    }

    document.querySelectorAll('.option').forEach(option => {
        option.addEventListener('click', () => {
            // Remove selected class from siblings
            const siblings = option.parentElement.querySelectorAll('.option');
            siblings.forEach(sib => sib.classList.remove('selected'));
            
            // Add selected class to clicked option
            option.classList.add('selected');
            
            // Store answer
            answers[currentQuestion] = option.dataset.value;
            
            // Move to next question or show results
            if (currentQuestion < 3) {
                currentQuestion++;
                setTimeout(() => showQuestion(currentQuestion), 500);
            } else {
                setTimeout(showResults, 500);
            }
        });
    });

    function showResults() {
        quizQuestions.style.display = 'none';
        quizResult.style.display = 'block';
        
        // Generate recommendation based on answers
        const recommendation = generateRecommendation(answers);
        
        document.querySelector('.result-content').innerHTML = `
            <div class="wine-recommendation">
                <h4>${recommendation.name}</h4>
                <p>${recommendation.description}</p>
                <div class="wine-details">
                    <span class="price">Price: ${recommendation.price}</span>
                    <span class="pairing">Perfect with: ${recommendation.pairing}</span>
                </div>
            </div>
        `;
    }

    restartQuiz.addEventListener('click', () => {
        quizResult.style.display = 'none';
        quizStart.style.display = 'block';
        currentQuestion = 1;
        answers = {};
        document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
    });

    function generateRecommendation(answers) {
        // Simple recommendation logic
        const recommendations = {
            red_bold_premium: {
                name: "Premium Cabernet Sauvignon",
                description: "A full-bodied red wine with rich tannins and complex flavors of black fruits and oak.",
                price: "K750",
                pairing: "Grilled T-Bone Steak"
            },
            fish_light_mid: {
                name: "Coastal Sauvignon Blanc",
                description: "Crisp and refreshing with citrus notes and mineral undertones.",
                price: "K350",
                pairing: "Grilled Fish"
            },
            // Add more recommendations based on combinations
        };

        // Simple matching logic (can be made more sophisticated)
        const key = `${answers[1]}_${answers[2]}_${answers[3]}`;
        return recommendations[key] || {
            name: "House Wine Selection",
            description: "Our sommelier will help you select the perfect wine based on your preferences.",
            price: "Varies",
            pairing: "Multiple Options"
        };
    }

    // Wine Pairing Calculator
    const pairingForm = document.querySelector('.pairing-form');
    const calculatorResult = document.querySelector('.calculator-result');
    const closeResult = document.querySelector('.btn-close-result');

    // Wine pairing database
    const pairingDatabase = {
        beef: {
            grilled: {
                none: ["Cabernet Sauvignon", "Malbec"],
                cream: ["Merlot", "Syrah"],
                spicy: ["Zinfandel", "Shiraz"],
                herb: ["Bordeaux Blend", "Cabernet Franc"]
            },
            // Add more combinations
        },
        fish: {
            grilled: {
                citrus: ["Sauvignon Blanc", "Pinot Grigio"],
                cream: ["Chardonnay", "Viognier"],
                herb: ["Vermentino", "Albariño"]
            },
            // Add more combinations
        }
        // Add more main ingredients
    };

    pairingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const mainIngredient = document.getElementById('mainIngredient').value;
        const cookingMethod = document.getElementById('cookingMethod').value;
        const sauce = document.getElementById('sauce').value;

        // Get wine recommendations
        const recommendations = getWineRecommendations(mainIngredient, cookingMethod, sauce);
        
        // Display results
        displayRecommendations(recommendations);
        calculatorResult.style.display = 'block';
    });

    function getWineRecommendations(ingredient, method, sauce) {
        try {
            return pairingDatabase[ingredient][method][sauce] || ["Our sommelier will help you select the perfect wine"];
        } catch {
            return ["Our sommelier will help you select the perfect wine"];
        }
    }

    function displayRecommendations(wines) {
        const recommendationsDiv = document.querySelector('.wine-recommendations');
        recommendationsDiv.innerHTML = wines.map(wine => `
            <div class="wine-recommendation">
                <h4>${wine}</h4>
                <p>Available by glass or bottle</p>
                <button class="btn-view-wine">View Details</button>
            </div>
        `).join('');
    }

    closeResult.addEventListener('click', () => {
        calculatorResult.style.display = 'none';
    });

    // Seasonal Wine Recommendations
    const seasonTabs = document.querySelectorAll('.season-tab');
    const seasons = {
        current: {
            name: "Winter Selection",
            dates: "June - August",
            wines: [
                {
                    name: "Pinotage Reserve",
                    origin: "Stellenbosch, South Africa",
                    notes: "Rich and warming with notes of dark berries and chocolate",
                    temp: "18°C",
                    price: "K450"
                },
                // Add more wines
            ]
        },
        upcoming: {
            name: "Spring Selection",
            dates: "September - November",
            wines: [
                {
                    name: "Sauvignon Blanc",
                    origin: "Marlborough, New Zealand",
                    notes: "Crisp and refreshing with citrus and tropical fruit notes",
                    temp: "10°C",
                    price: "K380"
                },
                // Add more wines
            ]
        }
    };

    seasonTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Update active tab
            seasonTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Update content
            const season = seasons[tab.dataset.season];
            updateSeasonalContent(season);
        });
    });

    function updateSeasonalContent(season) {
        const seasonInfo = document.querySelector('.season-info');
        seasonInfo.innerHTML = `
            <div class="season-header">
                <h3>${season.name}</h3>
                <span class="season-dates">${season.dates}</span>
            </div>
            <div class="seasonal-grid">
                ${season.wines.map(wine => `
                    <div class="seasonal-wine">
                        <div class="wine-image">
                            <img src="images/dining/wines/seasonal/${wine.name.toLowerCase().replace(' ', '-')}.jpg" alt="${wine.name}">
                            <div class="seasonal-badge">Featured</div>
                        </div>
                        <div class="wine-details">
                            <h4>${wine.name}</h4>
                            <p class="wine-origin">${wine.origin}</p>
                            <p class="wine-notes">${wine.notes}</p>
                            <div class="wine-temp">
                                <i class="fas fa-thermometer-half"></i>
                                <span>Serve at ${wine.temp}</span>
                            </div>
                            <div class="wine-price">${wine.price} per bottle</div>
                            <button class="btn-reserve-wine">Reserve a Bottle</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Wine Category Filter Functionality
    const wineTabs = document.querySelectorAll('.wine-tab');
    const wineCategories = document.querySelectorAll('.wine-category');

    // Show "all" category by default
    showCategory('all');

    wineTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs
            wineTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            tab.classList.add('active');

            const category = tab.getAttribute('data-category');
            showCategory(category);
        });
    });

    function showCategory(category) {
        wineCategories.forEach(cat => {
            if (category === 'all') {
                cat.style.display = 'grid';
            } else {
                cat.style.display = cat.getAttribute('data-category') === category ? 'grid' : 'none';
            }
        });
    }

    // Menu filtering
    const filterTabs = document.querySelectorAll('.filter-tab');
    const menuItems = document.querySelectorAll('.menu-item');

    // Show "all" category by default
    showMenuCategory('all');

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs
            filterTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            tab.classList.add('active');

            const category = tab.getAttribute('data-category');
            showMenuCategory(category);
        });
    });

    function showMenuCategory(category) {
        menuItems.forEach(item => {
            if (category === 'all') {
                item.style.display = 'grid';
            } else {
                item.style.display = item.getAttribute('data-category') === category ? 'grid' : 'none';
            }
        });
    }
}); 