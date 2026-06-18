document.addEventListener('DOMContentLoaded', function() {
    // Diamond rotation animation
    const diamond = document.querySelector('.diamond');
    
    // Add rotation class when scrolled into view
    function rotateDiamond() {
        diamond.classList.add('rotate');
    }

    // Use Intersection Observer to detect when diamond is visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                rotateDiamond();
            }
        });
    });

    observer.observe(diamond);
}); 