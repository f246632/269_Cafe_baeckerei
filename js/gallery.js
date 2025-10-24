// ===========================
// Gallery & Lightbox JavaScript
// ===========================

document.addEventListener('DOMContentLoaded', function() {

    // ===========================
    // Gallery Lightbox
    // ===========================
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    let currentImageIndex = 0;
    const images = Array.from(galleryItems).map(item => item.getAttribute('data-image'));

    // Open lightbox
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            currentImageIndex = index;
            openLightbox(images[currentImageIndex]);
        });
    });

    // Close lightbox
    lightboxClose.addEventListener('click', closeLightbox);

    // Close lightbox when clicking outside the image
    lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Previous image
    lightboxPrev.addEventListener('click', function(e) {
        e.stopPropagation();
        currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        updateLightboxImage();
    });

    // Next image
    lightboxNext.addEventListener('click', function(e) {
        e.stopPropagation();
        currentImageIndex = (currentImageIndex + 1) % images.length;
        updateLightboxImage();
    });

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
                updateLightboxImage();
                break;
            case 'ArrowRight':
                currentImageIndex = (currentImageIndex + 1) % images.length;
                updateLightboxImage();
                break;
        }
    });

    function openLightbox(imageSrc) {
        lightboxImg.src = imageSrc;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling

        // Preload adjacent images for smoother navigation
        preloadAdjacentImages();
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
        lightboxImg.src = '';
    }

    function updateLightboxImage() {
        // Fade out
        lightboxImg.style.opacity = '0';

        setTimeout(() => {
            lightboxImg.src = images[currentImageIndex];
            // Fade in
            lightboxImg.style.opacity = '1';
        }, 150);

        preloadAdjacentImages();
    }

    function preloadAdjacentImages() {
        // Preload previous image
        const prevIndex = (currentImageIndex - 1 + images.length) % images.length;
        const prevImg = new Image();
        prevImg.src = images[prevIndex];

        // Preload next image
        const nextIndex = (currentImageIndex + 1) % images.length;
        const nextImg = new Image();
        nextImg.src = images[nextIndex];
    }

    // Add transition to lightbox image
    lightboxImg.style.transition = 'opacity 0.3s ease';

    // ===========================
    // Touch Swipe Support for Mobile
    // ===========================
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swiped left - next image
                currentImageIndex = (currentImageIndex + 1) % images.length;
                updateLightboxImage();
            } else {
                // Swiped right - previous image
                currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
                updateLightboxImage();
            }
        }
    }

    // ===========================
    // Gallery Image Loading Animation
    // ===========================
    const galleryObserver = new IntersectionObserver(function(entries) {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'scale(1)';
                }, index * 50); // Stagger animation
                galleryObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });

    galleryItems.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'scale(0.9)';
        item.style.transition = 'all 0.5s ease';
        galleryObserver.observe(item);
    });

    // ===========================
    // Gallery Image Hover Effect Enhancement
    // ===========================
    galleryItems.forEach(item => {
        const img = item.querySelector('img');
        const overlay = item.querySelector('.gallery-overlay');

        item.addEventListener('mouseenter', function() {
            img.style.transform = 'scale(1.1)';
            overlay.style.opacity = '1';
        });

        item.addEventListener('mouseleave', function() {
            img.style.transform = 'scale(1)';
            overlay.style.opacity = '0';
        });
    });

    // ===========================
    // Image Loading Error Handling
    // ===========================
    const allImages = document.querySelectorAll('img');
    allImages.forEach(img => {
        img.addEventListener('error', function() {
            this.style.display = 'none';
            const parent = this.parentElement;
            if (parent && parent.classList.contains('gallery-item')) {
                parent.style.display = 'none';
            }
        });
    });

    // ===========================
    // Lazy Load Gallery Images with Blur Effect
    // ===========================
    const lazyImages = document.querySelectorAll('.gallery-item img[loading="lazy"]');

    const imageObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.style.filter = 'blur(10px)';
                img.style.transition = 'filter 0.5s ease';

                img.addEventListener('load', function() {
                    img.style.filter = 'blur(0)';
                });

                imageObserver.unobserve(img);
            }
        });
    });

    lazyImages.forEach(img => {
        imageObserver.observe(img);
    });

    // ===========================
    // Gallery Counter in Lightbox
    // ===========================
    const counterElement = document.createElement('div');
    counterElement.style.cssText = `
        position: absolute;
        top: 2rem;
        left: 50%;
        transform: translateX(-50%);
        color: white;
        font-size: 1.1rem;
        font-weight: 500;
        background: rgba(0, 0, 0, 0.5);
        padding: 0.5rem 1rem;
        border-radius: 20px;
        z-index: 2001;
    `;
    lightbox.appendChild(counterElement);

    function updateCounter() {
        counterElement.textContent = `${currentImageIndex + 1} / ${images.length}`;
    }

    // Update counter when opening lightbox or changing images
    const originalOpenLightbox = openLightbox;
    openLightbox = function(imageSrc) {
        originalOpenLightbox(imageSrc);
        updateCounter();
    };

    const originalUpdateLightboxImage = updateLightboxImage;
    updateLightboxImage = function() {
        originalUpdateLightboxImage();
        updateCounter();
    };

    // ===========================
    // Zoom on Double Click/Tap
    // ===========================
    let isZoomed = false;
    lightboxImg.addEventListener('dblclick', function() {
        if (!isZoomed) {
            this.style.transform = 'scale(1.5)';
            this.style.cursor = 'zoom-out';
            isZoomed = true;
        } else {
            this.style.transform = 'scale(1)';
            this.style.cursor = 'default';
            isZoomed = false;
        }
    });

    // Reset zoom when changing images
    const originalUpdateImage = updateLightboxImage;
    updateLightboxImage = function() {
        isZoomed = false;
        lightboxImg.style.transform = 'scale(1)';
        lightboxImg.style.cursor = 'default';
        originalUpdateImage();
    };

    // ===========================
    // Accessibility: Focus Management
    // ===========================
    function trapFocus(element) {
        const focusableElements = element.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];

        element.addEventListener('keydown', function(e) {
            if (e.key !== 'Tab') return;

            if (e.shiftKey) {
                if (document.activeElement === firstFocusable) {
                    lastFocusable.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastFocusable) {
                    firstFocusable.focus();
                    e.preventDefault();
                }
            }
        });
    }

    // Apply focus trap when lightbox is open
    const originalOpen = openLightbox;
    openLightbox = function(imageSrc) {
        originalOpen(imageSrc);
        setTimeout(() => lightboxClose.focus(), 100);
        trapFocus(lightbox);
    };

    console.log('%c📸 Gallery & Lightbox Loaded', 'color: #6F4E37; font-weight: bold;');
});
