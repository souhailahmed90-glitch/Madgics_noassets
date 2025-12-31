// Scroll-based divider animation
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const dividerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate');
            dividerObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe the section divider
const sectionDivider = document.querySelector('.section-divider');
if (sectionDivider) {
    dividerObserver.observe(sectionDivider);
}

// ============================================
// FAST SCROLL REVEAL ANIMATION
// ============================================

function initFocusScrollAnimation() {
    // Apply to both texts
    const focusTexts = [
        document.getElementById('focus-text'),
        document.getElementById('studio-text')
    ].filter(text => text !== null);

    focusTexts.forEach(focusText => {
        // Set initial state (hidden)
        focusText.style.cssText = `
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.4s cubic-bezier(0.55, 0.085, 0.68, 0.53), transform 0.4s cubic-bezier(0.55, 0.085, 0.68, 0.53);
        `;

        // Fast scroll reveal only
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const element = entry.target;
                
                if (entry.isIntersecting) {
                    // Fast reveal animation
                    element.style.opacity = '1';
                    element.style.transform = 'translateY(0)';
                    revealObserver.unobserve(element); // Remove after first reveal
                }
            });
        }, {
            root: null,
            rootMargin: '-10% 0px -10% 0px', // Trigger 10% early
            threshold: 0.1 // Trigger when 10% visible
        });

        // Start observing
        revealObserver.observe(focusText);
    });
}

// ============================================
// CIRCULAR TEXT ANIMATION
// ============================================

function initCircularTextAnimation() {
    const circularText = document.getElementById('circular-text');
    if (!circularText) return;

    // Set initial rotation
    let currentRotation = 0;
    let isHovered = false;
    let animationId;

    // Animation function
    function animateCircularText() {
        if (!isHovered) {
            currentRotation += 0.3; // Normal speed (20s for full rotation)
        } else {
            currentRotation += 1.2; // Speed up (5s for full rotation)
        }
        
        circularText.style.transform = `rotate(${currentRotation}deg)`;
        animationId = requestAnimationFrame(animateCircularText);
    }

    // Mouse events
    circularText.addEventListener('mouseenter', () => {
        isHovered = true;
        circularText.style.transform = `rotate(${currentRotation}deg) scale(0.8)`;
    });

    circularText.addEventListener('mouseleave', () => {
        isHovered = false;
        circularText.style.transform = `rotate(${currentRotation}deg) scale(1)`;
    });

    // Start animation
    animateCircularText();
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initFocusScrollAnimation();
    initCircularTextAnimation();
});

// ============================================
// SMOOTH SCROLL TEXT ANIMATION SYSTEM
// ============================================

function initSmoothScrollTextAnimation() {
    // Select all large text elements
    const largeTexts = document.querySelectorAll('h1, h2, .section-title, .hero-headline, .contact-cta-title, .newsletter-title');
    
    // Set initial state for all texts
    largeTexts.forEach(text => {
        text.style.opacity = '0';
        text.style.transform = 'translateY(40px)';
        text.style.transition = 'opacity 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        text.setAttribute('data-scroll-animated', 'true');
    });

    // Create intersection observer for smooth fade in
    const textObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const element = entry.target;
            
            if (entry.isIntersecting) {
                // Calculate smooth fade based on intersection ratio
                const ratio = entry.intersectionRatio;
                
                if (ratio > 0.1) {
                    // Start fading in smoothly
                    const smoothOpacity = Math.min(1, ratio * 1.5);
                    const smoothTranslateY = Math.max(0, 40 * (1 - ratio));
                    
                    element.style.opacity = smoothOpacity;
                    element.style.transform = `translateY(${smoothTranslateY}px)`;
                    
                    // When fully visible, ensure complete opacity
                    if (ratio >= 0.8) {
                        element.style.opacity = '1';
                        element.style.transform = 'translateY(0)';
                    }
                }
            } else {
                // Smooth fade out when scrolling up
                if (entry.boundingClientRect.top > 0) {
                    element.style.opacity = '0.2';
                    element.style.transform = 'translateY(30px)';
                }
            }
        });
    }, {
        root: null,
        rootMargin: '-15% 0px -15% 0px', // Trigger when element is 70% visible
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] // Many thresholds for ultra-smooth
    });

    // Enhanced smooth scroll handler
    let lastScrollY = window.scrollY;
    let ticking = false;

    function smoothUpdateTexts() {
        const currentScrollY = window.scrollY;
        const scrollDelta = Math.abs(currentScrollY - lastScrollY);
        
        // Only update if there's meaningful scroll movement
        if (scrollDelta > 1) {
            largeTexts.forEach(text => {
                const rect = text.getBoundingClientRect();
                const viewportHeight = window.innerHeight;
                const elementCenter = rect.top + rect.height / 2;
                const viewportCenter = viewportHeight / 2;
                
                // Calculate distance from viewport center
                const distanceFromCenter = Math.abs(elementCenter - viewportCenter);
                const maxDistance = viewportHeight;
                
                // Calculate smooth opacity based on distance from center
                const visibilityScore = Math.max(0, 1 - (distanceFromCenter / maxDistance));
                
                // Apply smooth easing function
                const easedVisibility = easeOutCubic(visibilityScore);
                
                if (rect.top < viewportHeight && rect.bottom > 0) {
                    // Element is in viewport
                    const opacity = Math.max(0.1, easedVisibility);
                    const translateY = Math.max(0, 40 * (1 - easedVisibility));
                    
                    text.style.opacity = opacity;
                    text.style.transform = `translateY(${translateY}px)`;
                } else if (rect.top > viewportHeight) {
                    // Element is below viewport
                    text.style.opacity = '0';
                    text.style.transform = 'translateY(40px)';
                } else if (rect.bottom < 0) {
                    // Element is above viewport
                    text.style.opacity = '0.2';
                    text.style.transform = 'translateY(20px)';
                }
            });
        }
        
        lastScrollY = currentScrollY;
        ticking = false;
    }

    // Smooth easing function
    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    // Throttled smooth scroll handler
    function onSmoothScroll() {
        if (!ticking) {
            requestAnimationFrame(smoothUpdateTexts);
            ticking = true;
        }
    }

    // Start observing all texts
    largeTexts.forEach(text => {
        textObserver.observe(text);
    });

    // Add smooth scroll listener
    window.addEventListener('scroll', onSmoothScroll, { passive: true });
    
    // Initial smooth update
    setTimeout(smoothUpdateTexts, 200);
}

// Initialize on load
document.addEventListener('DOMContentLoaded', initSmoothScrollTextAnimation);

// Observe the Why Madgics section divider
const whyMadgicsDivider = document.querySelector('.why-madgics-section .section-divider');
if (whyMadgicsDivider) {
    dividerObserver.observe(whyMadgicsDivider);
}

// Chrome Marquee Fix - Force layout recalculation
document.addEventListener('DOMContentLoaded', function() {
    // Briefly remove and reapply animation to force Chrome repaint
    // This is now handled by CSS only
});

// Ensure divider observer works after DOM is ready
if (sectionDivider) {
    dividerObserver.observe(sectionDivider);
}

// Services Video Interaction
const serviceItems = document.querySelectorAll('.service-item');
const serviceVideo = document.querySelector('.service-video');
const servicesList = document.querySelector('.services-list');
let currentVideo = 'https://res.cloudinary.com/dep0ucllf/video/upload/f_auto,q_auto,w_1920/1projectmapping_wbxvz4.mp4';
let isAnimating = false;

// Chrome-specific: Force video element to be ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, setting up Chrome video fix');
    
    if (serviceVideo) {
        // Force Chrome to recognize the video element
        serviceVideo.muted = true;
        serviceVideo.autoplay = false;
        serviceVideo.playsinline = true;
        
        console.log('Chrome video attributes set');
    }
});

// Preload all videos
const videoSources = [
    'https://res.cloudinary.com/dep0ucllf/video/upload/f_auto,q_auto,w_1920/1projectmapping_wbxvz4.mp4',
    'https://res.cloudinary.com/dep0ucllf/video/upload/f_auto,q_auto,w_1920/2hologrammes_illusions', 
    'https://res.cloudinary.com/dep0ucllf/video/upload/f_auto,q_auto,w_1920/3lumière_scénographie',
    'https://res.cloudinary.com/dep0ucllf/video/upload/f_auto,q_auto,w_1920/4contenuvidéo_3d',
    'https://res.cloudinary.com/dep0ucllf/video/upload/f_auto,q_auto,w_1920/5installationsimmersives',
    'https://res.cloudinary.com/dep0ucllf/video/upload/f_auto,q_auto,w_1920/6directiontechnique_show_control'
];

// Create video elements for preloading
videoSources.forEach(src => {
    const video = document.createElement('video');
    video.preload = 'auto';
    video.src = src;
});

// Handle service item interactions
serviceItems.forEach((item, index) => {
    // Desktop hover - Chrome fix with user interaction
    item.addEventListener('mouseenter', function() {
        console.log('Chrome hover detected');
        
        // Force Chrome user interaction context
        if (serviceVideo) {
            serviceVideo.muted = true;
            serviceVideo.playsinline = true;
        }
        
        const videoFile = this.dataset.video;
        if (videoFile && videoFile !== currentVideo && !isAnimating) {
            console.log('Chrome switching video to:', videoFile);
            switchVideo(videoFile);
            updateActiveState(this);
            updateVideoPosition(index);
        }
    });
    
    // Mobile tap
    item.addEventListener('click', function() {
        const videoFile = this.dataset.video;
        if (videoFile && videoFile !== currentVideo && !isAnimating) {
            switchVideo(videoFile);
            updateActiveState(this);
            updateVideoPosition(index);
        }
    });
});

// Handle smooth scrolling within services section
if (servicesList) {
    servicesList.addEventListener('scroll', function() {
        if (isAnimating) return;
        
        const scrollPercentage = this.scrollTop / (this.scrollHeight - this.clientHeight);
        const maxOffset = 100;
        const yOffset = (scrollPercentage - 0.5) * maxOffset;
        
        if (serviceVideo && serviceVideo.classList.contains('active')) {
            serviceVideo.style.transform = `scale(1) translateY(${yOffset}px)`;
        }
    });
}

// Smooth video position update based on service index
function updateVideoPosition(index) {
    if (!serviceVideo) return;
    
    // Calculate vertical position based on service index
    const totalServices = serviceItems.length;
    const progress = index / (totalServices - 1); // 0 to 1
    const maxOffset = 120; // Maximum vertical movement in pixels
    const yOffset = (progress - 0.5) * maxOffset; // Centered movement
    
    // Apply smooth vertical translation to video preview container
    const videoPreview = document.querySelector('.video-preview');
    if (videoPreview) {
        // Calculate new padding based on service index
        const basePadding = 24; // 1.5rem in pixels
        const paddingIncrease = progress * 40; // Gradual increase
        const newPaddingTop = basePadding + paddingIncrease;
        
        // Apply smooth transition
        videoPreview.style.paddingTop = `${newPaddingTop}px`;
    }
    
    // Apply smooth vertical translation to video
    serviceVideo.style.transform = `scale(1) translateY(${yOffset}px)`;
}

// Handle smooth scrolling within services section
if (servicesList) {
    servicesList.addEventListener('scroll', function() {
        if (isAnimating) return;
        
        const scrollPercentage = this.scrollTop / (this.scrollHeight - this.clientHeight);
        const maxOffset = 100;
        const yOffset = (scrollPercentage - 0.5) * maxOffset;
        
        if (serviceVideo && serviceVideo.classList.contains('active')) {
            serviceVideo.style.transform = `scale(1) translateY(${yOffset}px)`;
        }
    });
}

function switchVideo(videoFile) {
    console.log('Chrome switchVideo called:', videoFile);
    
    if (!serviceVideo || isAnimating) {
        console.log('Chrome switchVideo early return');
        return;
    }
    
    isAnimating = true;
    console.log('Chrome isAnimating set to true');
    
    // Fade out current video
    serviceVideo.classList.remove('active');
    console.log('Chrome removed active class');
    
    // Switch video source
    setTimeout(() => {
        // Find the matching Cloudinary URL
        const cloudinaryUrl = videoSources.find(src => src.includes(videoFile.replace('.mp4', '')));
        const finalUrl = cloudinaryUrl || `https://res.cloudinary.com/dep0ucllf/video/upload/f_auto,q_auto,w_1920/${videoFile.replace('.mp4', '')}`;
        console.log('Chrome loading video:', finalUrl);
        serviceVideo.src = finalUrl;
        serviceVideo.load();
        
        // Force Chrome attributes again
        serviceVideo.muted = true;
        serviceVideo.playsinline = true;
        
        console.log('Chrome attempting to play');
        serviceVideo.play().then(() => {
            console.log('Chrome video played successfully');
            setTimeout(() => {
                serviceVideo.classList.add('active');
                console.log('Chrome added active class');
                isAnimating = false;
                console.log('Chrome isAnimating set to false');
            }, 50);
        }).catch(error => {
            console.log('Chrome video play failed:', error);
            // Still show video frame
            setTimeout(() => {
                serviceVideo.classList.add('active');
                console.log('Chrome added active class despite error');
                isAnimating = false;
            }, 50);
        });
    }, 200);
    
    currentVideo = videoFile;
    console.log('Chrome updated currentVideo');
}

function updateActiveState(activeItem) {
    serviceItems.forEach(item => item.classList.remove('active'));
    activeItem.classList.add('active');
}

// Before/After Slider Interaction
const comparisonSlider = document.querySelector('.comparison-slider');
const sliderHandle = document.querySelector('.slider-handle');
const afterImage = document.querySelector('.after-image');
const toggleBtns = document.querySelectorAll('.toggle-btn');

if (comparisonSlider && sliderHandle) {
    let isDragging = false;
    let currentX = 0; // Start at 0% (all the way left)
    
    // Initialize slider position
    updateSliderPosition(comparisonSlider.offsetWidth * 0);
    
    // Update slider position
    function updateSliderPosition(x) {
        const rect = comparisonSlider.getBoundingClientRect();
        const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
        currentX = percentage;
        
        // Update width for after image with smooth transition
        afterImage.style.width = `${percentage}%`;
        
        // Update slider handle position with smooth transition
        sliderHandle.style.left = `${percentage}%`;
        
        // Add smooth transition class during drag
        if (isDragging) {
            afterImage.style.transition = 'none';
            sliderHandle.style.transition = 'none';
        }
    }
    
    // Mouse events
    sliderHandle.addEventListener('mousedown', (e) => {
        isDragging = true;
        e.preventDefault();
        // Disable transitions during drag for immediate response
        afterImage.style.transition = 'none';
        sliderHandle.style.transition = 'none';
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        
        const rect = comparisonSlider.getBoundingClientRect();
        const x = e.clientX - rect.left;
        updateSliderPosition(x);
    });
    
    document.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            // Re-enable smooth transitions when drag ends
            afterImage.style.transition = '';
            sliderHandle.style.transition = '';
        }
    });
    
    // Touch events for mobile
    sliderHandle.addEventListener('touchstart', (e) => {
        isDragging = true;
        e.preventDefault();
        // Disable transitions during drag for immediate response
        afterImage.style.transition = 'none';
        sliderHandle.style.transition = 'none';
    });
    
    document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        
        const rect = comparisonSlider.getBoundingClientRect();
        const x = e.touches[0].clientX - rect.left;
        updateSliderPosition(x);
    });
    
    document.addEventListener('touchend', () => {
        if (isDragging) {
            isDragging = false;
            // Re-enable smooth transitions when drag ends
            afterImage.style.transition = '';
            sliderHandle.style.transition = '';
        }
    });
    
    // Click to position
    comparisonSlider.addEventListener('click', (e) => {
        if (isDragging) return;
        
        const rect = comparisonSlider.getBoundingClientRect();
        const x = e.clientX - rect.left;
        updateSliderPosition(x);
    });
}

// Mobile toggle buttons
toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const state = btn.dataset.state;
        
        // Update active button
        toggleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Show/hide after image
        if (afterImage) {
            if (state === 'before') {
                afterImage.classList.add('hidden');
            } else {
                afterImage.classList.remove('hidden');
            }
        }
    });
});

// Mobile drag functionality
const isMobile = window.innerWidth <= 768;
let isDragging = false;
let startX = 0;
let currentX = 50; // Start at 50%

if (isMobile && comparisonSlider && sliderHandle) {
    // Initialize mobile slider at 50% (center position)
    currentX = 50;
    afterImage.style.width = '50%';
    sliderHandle.style.left = '50%';
    
    // Touch events for mobile drag
    comparisonSlider.addEventListener('touchstart', (e) => {
        isDragging = true;
        startX = e.touches[0].clientX;
        
        // Disable transitions during drag
        afterImage.style.transition = 'none';
        sliderHandle.style.transition = 'none';
    });
    
    comparisonSlider.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        
        e.preventDefault();
        const currentTouchX = e.touches[0].clientX;
        const rect = comparisonSlider.getBoundingClientRect();
        const deltaX = currentTouchX - startX;
        const percentage = Math.max(0, Math.min(100, ((deltaX / rect.width) * 100) + currentX));
        
        // Update in real-time
        afterImage.style.width = `${percentage}%`;
        sliderHandle.style.left = `${percentage}%`;
    });
    
    comparisonSlider.addEventListener('touchend', () => {
        if (!isDragging) return;
        
        isDragging = false;
        currentX = parseFloat(afterImage.style.width) || 50;
        
        // Re-enable smooth transitions
        afterImage.style.transition = 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        sliderHandle.style.transition = 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    });
    
    // Mouse events for desktop testing
    comparisonSlider.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        
        afterImage.style.transition = 'none';
        sliderHandle.style.transition = 'none';
    });
    
    comparisonSlider.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        
        const currentMouseX = e.clientX;
        const rect = comparisonSlider.getBoundingClientRect();
        const deltaX = currentMouseX - startX;
        const percentage = Math.max(0, Math.min(100, ((deltaX / rect.width) * 100) + currentX));
        
        afterImage.style.width = `${percentage}%`;
        sliderHandle.style.left = `${percentage}%`;
    });
    
    comparisonSlider.addEventListener('mouseup', () => {
        if (!isDragging) return;
        
        isDragging = false;
        currentX = parseFloat(afterImage.style.width) || 50;
        
        afterImage.style.transition = 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        sliderHandle.style.transition = 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    });
    
    comparisonSlider.addEventListener('mouseleave', () => {
        if (isDragging) {
            isDragging = false;
            currentX = parseFloat(afterImage.style.width) || 50;
            
            afterImage.style.transition = 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
            sliderHandle.style.transition = 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        }
    });
}

// Mobile reveal button functionality (disabled)
const mobileRevealBtn = document.getElementById('mobileRevealBtn');

if (mobileRevealBtn) {
    mobileRevealBtn.style.display = 'none';
}

// Image navigation dots
const dots = document.querySelectorAll('.dot');
const beforeImage = document.querySelector('.before-image img');
const afterImageImg = document.querySelector('.after-image img');

// Image sets for different transformations
const imageSets = {
    1: { before: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/1avant', after: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/1après' },
    2: { before: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/2avant', after: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/2après' },
    3: { before: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/3avant', after: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/3après' }
};

dots.forEach(dot => {
    dot.addEventListener('click', () => {
        const imageNumber = dot.dataset.image;
        
        // Update active dot
        dots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        
        // Reset slider to initial position (0% - all the way left)
        currentX = 0;
        afterImage.style.width = '0%';
        sliderHandle.style.left = '0%';
        
        // Update images with fade effect
        const images = imageSets[imageNumber];
        if (images && beforeImage && afterImageImg) {
            // Add fade effect
            beforeImage.style.opacity = '0';
            afterImageImg.style.opacity = '0';
            
            setTimeout(() => {
                beforeImage.src = images.before;
                afterImageImg.src = images.after;
                
                // Fade back in
                setTimeout(() => {
                    beforeImage.style.opacity = '1';
                    afterImageImg.style.opacity = '1';
                }, 50);
            }, 200);
        }
        
        // Reset mobile reveal button state when changing dots
        if (mobileRevealBtn && window.innerWidth <= 768) {
            // Reset slider to 50% (center position)
            currentX = 50;
            afterImage.style.width = '50%';
            sliderHandle.style.left = '50%';
        }
    });
});

// Add fade transition to images
if (beforeImage) beforeImage.style.transition = 'opacity 0.3s ease';
if (afterImageImg) afterImageImg.style.transition = 'opacity 0.3s ease';

// Set first item as active by default
console.log('Chrome: Setting up initial video');
if (serviceItems.length > 0) {
    serviceItems[0].classList.add('active');
    console.log('Chrome: First service item set as active');
    
    // Start first video with Cloudinary URL
    if (serviceVideo) {
        console.log('Chrome: Loading initial video');
        serviceVideo.src = 'https://res.cloudinary.com/dep0ucllf/video/upload/f_auto,q_auto,w_1920/1projectmapping_wbxvz4.mp4';
        serviceVideo.load();
        
        // Force Chrome attributes
        serviceVideo.muted = true;
        serviceVideo.playsinline = true;
        
        serviceVideo.play().then(() => {
            console.log('Chrome: Initial video played successfully');
            setTimeout(() => {
                serviceVideo.classList.add('active');
                console.log('Chrome: Initial video now active');
            }, 500);
        }).catch(error => {
            console.log('Chrome: Initial video play failed:', error);
            // Still show video frame
            setTimeout(() => {
                serviceVideo.classList.add('active');
                console.log('Chrome: Initial video shown despite error');
            }, 500);
        });
    } else {
        console.log('Chrome: No serviceVideo element found!');
    }
} else {
    console.log('Chrome: No service items found!');
}

// Animate section dividers on scroll
const sectionDividers = document.querySelectorAll('.section-divider');
if (sectionDividers.length > 0) {
    console.log('Section dividers found, waiting for scroll...');
    
    // Create intersection observer for scroll animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                console.log('Section divider is visible, animating...');
                entry.target.classList.add('animate');
                console.log('Section divider animated');
                observer.unobserve(entry.target); // Stop observing after animation
            }
        });
    }, {
        threshold: 0.1 // Trigger when 10% of element is visible
    });
    
    // Observe all section dividers
    sectionDividers.forEach(divider => {
        observer.observe(divider);
    });
} else {
    console.log('Section dividers not found');
}

// Scroll-reactive title animation - Simple working version
const scrollReactiveTitle = document.querySelector('.scroll-reactive');
if (scrollReactiveTitle) {
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let titleTransform = 0;
    let rafId = null;
    
    function updateTitlePosition() {
        titleTransform += scrollVelocity * 0.3;
        
        const maxTransform = 50;
        const clampedTransform = Math.max(-maxTransform, Math.min(maxTransform, titleTransform));
        
        scrollReactiveTitle.style.marginLeft = `${clampedTransform}px`;
        scrollReactiveTitle.style.marginRight = `-${clampedTransform}px`;
        
        scrollVelocity *= 0.9;
        
        if (Math.abs(scrollVelocity) > 0.01) {
            rafId = requestAnimationFrame(updateTitlePosition);
        } else {
            const returnAnimation = () => {
                titleTransform *= 0.85;
                const clampedTransform = Math.max(-maxTransform, Math.min(maxTransform, titleTransform));
                
                scrollReactiveTitle.style.marginLeft = `${clampedTransform}px`;
                scrollReactiveTitle.style.marginRight = `-${clampedTransform}px`;
                
                if (Math.abs(titleTransform) > 0.1) {
                    requestAnimationFrame(returnAnimation);
                } else {
                    scrollReactiveTitle.style.marginLeft = '0px';
                    scrollReactiveTitle.style.marginRight = '0px';
                }
            };
            returnAnimation();
        }
    }
    
    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        const scrollDelta = currentScrollY - lastScrollY;
        
        scrollVelocity = scrollDelta;
        
        if (rafId) {
            cancelAnimationFrame(rafId);
        }
        
        rafId = requestAnimationFrame(updateTitlePosition);
        
        lastScrollY = currentScrollY;
    }, { passive: true });
}

// Logo Carousel Auto-Population - REMOVED
// Function removed as carousel no longer exists

// AGGRESSIVE SAFARI ANIMATION START
function forceSafariAnimationStart(content1, content2) {
    console.log('🔥 AGGRESSIVE SAFARI FIX STARTED');
    
    // Method 1: Direct animation manipulation
    const restartAnimation = (element, animationName) => {
        element.style.animation = 'none';
        element.offsetHeight; // Force reflow
        element.style.animation = `${animationName} 60s linear infinite`;
        element.style.animationPlayState = 'running';
        element.style.webkitAnimationPlayState = 'running';
    };
    
    // Method 2: Transform forcing
    const forceTransform = (element) => {
        element.style.transform = 'translateZ(0) translateX(0)';
        element.style.webkitTransform = 'translateZ(0) translateX(0)';
        element.offsetHeight; // Force reflow
    };
    
    // Method 3: Visibility forcing
    const forceVisibility = (element) => {
        element.style.opacity = '0.999';
        element.offsetHeight; // Force reflow
        element.style.opacity = '1';
    };
    
    // Apply all methods with different timings
    setTimeout(() => {
        console.log('🔥 Method 1: Animation restart');
        restartAnimation(content1, 'scrollLeft');
        restartAnimation(content2, 'scrollRight');
        forceTransform(content1);
        forceTransform(content2);
    }, 50);
    
    setTimeout(() => {
        console.log('🔥 Method 2: Transform force');
        forceTransform(content1);
        forceTransform(content2);
    }, 150);
    
    setTimeout(() => {
        console.log('🔥 Method 3: Visibility force');
        forceVisibility(content1);
        forceVisibility(content2);
    }, 250);
    
    setTimeout(() => {
        console.log('🔥 Method 4: Final animation restart');
        restartAnimation(content1, 'scrollLeft');
        restartAnimation(content2, 'scrollRight');
    }, 350);
    
    // Continuous animation check
    let checkCount = 0;
    const checkAnimation = setInterval(() => {
        checkCount++;
        const computedStyle1 = window.getComputedStyle(content1);
        const computedStyle2 = window.getComputedStyle(content2);
        
        if (computedStyle1.animationPlayState === 'running' && 
            computedStyle2.animationPlayState === 'running') {
            console.log('✅ Safari animations are running!');
            clearInterval(checkAnimation);
        } else if (checkCount > 10) {
            console.log('🔥 Final force attempt');
            restartAnimation(content1, 'scrollLeft');
            restartAnimation(content2, 'scrollRight');
            clearInterval(checkAnimation);
        }
    }, 100);
}

// Force Safari carousel animation to start immediately
function forceSafariCarouselStart(content1, content2) {
    console.log('Starting Safari carousel fix...');
    
    // Multiple approaches to force Safari to start animation
    const attempts = [
        () => {
            // Method 1: Direct animation play
            content1.style.animationPlayState = 'running';
            content2.style.animationPlayState = 'running';
            console.log('Method 1: Animation play state set to running');
        },
        () => {
            // Method 2: Force reflow with transform change
            content1.style.transform = 'translateZ(0) translateX(1px)';
            content2.style.transform = 'translateZ(0) translateX(-1px)';
            void content1.offsetWidth;
            void content2.offsetWidth;
            content1.style.transform = 'translateZ(0)';
            content2.style.transform = 'translateZ(0)';
            console.log('Method 2: Transform reflow completed');
        },
        () => {
            // Method 3: Complete animation restart
            const anim1 = content1.style.animation;
            const anim2 = content2.style.animation;
            content1.style.animation = 'none';
            content2.style.animation = 'none';
            void content1.offsetWidth;
            void content2.offsetWidth;
            content1.style.animation = anim1 || 'scrollLeft 60s linear infinite';
            content2.style.animation = anim2 || 'scrollRight 60s linear infinite';
            console.log('Method 3: Animation restart completed');
        },
        () => {
            // Method 4: Force visibility change
            content1.style.opacity = '0.99';
            content2.style.opacity = '0.99';
            void content1.offsetWidth;
            void content2.offsetWidth;
            content1.style.opacity = '1';
            content2.style.opacity = '1';
            console.log('Method 4: Opacity change completed');
        }
    ];
    
    // Try each method with increasing delays
    attempts.forEach((method, index) => {
        setTimeout(() => {
            try {
                method();
                console.log(`Safari fix attempt ${index + 1} executed`);
            } catch (error) {
                console.error(`Safari fix attempt ${index + 1} failed:`, error);
            }
        }, (index + 1) * 200); // 200ms, 400ms, 600ms, 800ms delays
    });
    
    // Final GSAP refresh if available
    setTimeout(() => {
        if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
            console.log('GSAP ScrollTrigger refreshed');
        }
    }, 1000);
    
    // Visual test - add a class to verify the fix is running
    setTimeout(() => {
        content1.classList.add('safari-fix-active');
        content2.classList.add('safari-fix-active');
        console.log('Safari fix classes added');
    }, 100);
}

// Categories Scroll Animation
function initializeCategoriesAnimation() {
    const categoryItems = document.querySelectorAll('.category-item');
    const categoriesCTA = document.querySelector('.categories-cta');
    
    if (categoryItems.length > 0) {
        // Create intersection observer for scroll animation
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Animate categories in sequence from left to right
                    categoryItems.forEach((item, index) => {
                        setTimeout(() => {
                            item.classList.add('animate');
                        }, index * 100); // 100ms stagger between each category
                    });
                    
                    // Animate CTA after categories
                    if (categoriesCTA) {
                        setTimeout(() => {
                            categoriesCTA.classList.add('animate');
                        }, categoryItems.length * 100 + 200); // 200ms after last category
                    }
                    
                    // Stop observing after animation
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.3 // Trigger when 30% of element is visible
        });
        
        // Start observing the categories container
        const categoriesContainer = document.querySelector('.categories-list');
        if (categoriesContainer) {
            observer.observe(categoriesContainer);
        }
        
        // JavaScript hover events on containers only
        categoryItems.forEach(item => {
            // Add hover class on mouse enter
            item.addEventListener('mouseenter', function() {
                this.classList.add('is-hovered');
            });
            
            // Remove hover class on mouse leave
            item.addEventListener('mouseleave', function() {
                this.classList.remove('is-hovered');
            });
            
            // Fallback events for older browsers
            item.addEventListener('mouseover', function() {
                this.classList.add('is-hovered');
            });
            
            item.addEventListener('mouseout', function() {
                this.classList.remove('is-hovered');
            });
        });
    }
}

// Trust Block Scroll Animation
function initializeTrustBlockAnimation() {
    const trustBlock = document.querySelector('.trust-block');
    
    if (trustBlock) {
        // Create intersection observer for scroll animation
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Add animate class to trigger entrance animation
                    trustBlock.classList.add('animate');
                    // Stop observing after animation
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.2 // Trigger when 20% of element is visible
        });
        
        // Start observing the trust block
        observer.observe(trustBlock);
    }
}

// Initialize carousel and animations when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Clear carousel content first to prevent duplication
    const carouselContent1 = document.querySelector('.carousel-line-1 .carousel-content');
    const carouselContent2 = document.querySelector('.carousel-line-2 .carousel-content');
    if (carouselContent1) carouselContent1.innerHTML = '';
    if (carouselContent2) carouselContent2.innerHTML = '';
    
    initializeCategoriesAnimation();
    initializeTrustBlockAnimation();
    
    // Initialize GSAP ScrollTrigger if available
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        initScrollFloat();
    }
    
    // Proper Safari-friendly carousel initialization
    window.addEventListener('load', () => {
        requestAnimationFrame(() => {
            setTimeout(() => {
                // initializeLogoCarousel() - REMOVED
                // Carousel no longer exists
            }, 80);
        });
    });
    
    // Initialize Projects Canvas
    setTimeout(() => {
        initProjectsCanvas();
    }, 500);
});

// Projects Stack to Grid Transition Implementation
function initProjectsCanvas() {
    const container = document.querySelector('.projects-container');
    const overlay = document.querySelector('.projects-overlay');
    const grid = document.querySelector('.projects-grid');
    const projectItems = document.querySelectorAll('.projects-overlay .project-item');
    const arrowLeft = document.querySelector('.arrow-left');
    const arrowRight = document.querySelector('.arrow-right');
    
    if (!container || !overlay || !projectItems.length) {
        console.log('Projects Transition: Elements not found');
        return;
    }

    // State management
    let currentState = 'stack'; // 'stack' or 'grid'
    let isTransitioning = false;
    
    // Fixed items array
    const items = [
        { image: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/project-01', text: 'PROJET 01' },
        { image: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/project-02', text: 'PROJET 02' },
        { image: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/project-03', text: 'PROJET 03' },
        { image: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/project-04', text: 'PROJET 04' },
        { image: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/project-05', text: 'PROJET 05' },
        { image: 'https://res.cloudinary.com/dep0ucllf/image/upload/f_auto,q_auto/project-06', text: 'PROJET 06' }
    ];

    // Duplicate for infinite loop
    const mediasImages = items.concat(items);
    
    // Carousel state (for stack mode)
    let currentX = 0;
    let targetX = 0;
    let isHovered = false;
    let animationId = null;
    
    // Container dimensions
    let width = container.offsetWidth;
    let height = container.offsetHeight;
    
    // Project dimensions
    const projectWidth = width * 0.4;
    const projectHeight = height * 0.8;
    const spacing = width * 0.05;
    
    // Auto-scroll speed
    const scrollSpeed = 0.5;
    
    // Navigation distance
    const navigationDistance = projectWidth + spacing;
    
    // Initialize positions for stack state
    function updateStackPositions() {
        if (currentState !== 'stack') return;
        
        projectItems.forEach((item, index) => {
            const baseX = index * (projectWidth + spacing);
            const x = (baseX - currentX) % (mediasImages.length * (projectWidth + spacing));
            const normalizedX = x < 0 ? x + mediasImages.length * (projectWidth + spacing) : x;
            
            item.style.left = `${normalizedX}px`;
            item.style.width = `${projectWidth}px`;
            item.style.height = `${projectHeight}px`;
            
            // Stack effects
            const distanceFromCenter = Math.abs(normalizedX + projectWidth/2 - width/2);
            const maxDistance = width/2;
            const normalizedDistance = distanceFromCenter / maxDistance;
            
            const positionRatio = normalizedX / (mediasImages.length * (projectWidth + spacing));
            let easeMultiplier = 1;
            
            // Fade out à gauche
            const leftEdgeDistance = normalizedX;
            if (leftEdgeDistance < 100) {
                const fadeOutRatio = leftEdgeDistance / 100;
                easeMultiplier *= fadeOutRatio;
            }
            
            // Ease in/out
            if (positionRatio < 0.2) {
                easeMultiplier = positionRatio / 0.2;
            } else if (positionRatio > 0.8) {
                easeMultiplier = (1 - positionRatio) / 0.2;
            }
            
            const baseScale = Math.max(0.7, 1 - normalizedDistance * 0.3);
            const scale = 0.7 + (baseScale - 0.7) * easeMultiplier;
            
            const baseStackOffset = normalizedDistance * 20;
            const stackOffset = baseStackOffset * easeMultiplier;
            
            const baseRotation = (normalizedX + projectWidth/2 - width/2) / width * 2;
            const rotation = baseRotation * easeMultiplier;
            
            const baseOpacity = Math.max(0.5, 1 - normalizedDistance * 0.5);
            const opacity = 0.5 + (baseOpacity - 0.5) * easeMultiplier;
            
            if (leftEdgeDistance < 100) {
                const fadeOutOpacity = leftEdgeDistance / 100;
                item.style.opacity = opacity * fadeOutOpacity;
            } else {
                item.style.opacity = opacity;
            }
            
            const zIndex = Math.floor((1 - normalizedDistance) * 100);
            
            item.style.transform = `
                translateY(calc(-50% + ${stackOffset}px)) 
                scale(${scale}) 
                rotate(${rotation}deg)
            `;
            item.style.zIndex = zIndex;
            item.style.display = 'block';
        });
        
        // Gérer la visibilité des flèches selon le projet centré
        updateArrowsVisibility();
    }
    
    // Update arrows visibility based on current project
    function updateArrowsVisibility() {
        const centerPosition = width / 2;
        let closestProject = null;
        let closestDistance = Infinity;
        
        projectItems.forEach((item, index) => {
            const itemLeft = parseFloat(item.style.left) || 0;
            const itemCenter = itemLeft + projectWidth / 2;
            const distance = Math.abs(itemCenter - centerPosition);
            
            if (distance < closestDistance) {
                closestDistance = distance;
                closestProject = index % 6; // 0-5 pour PROJET 01-06
            }
        });
        
        // Si PROJET 05 (index 4) ou PROJET 06 (index 5) est centré, cacher la flèche droite
        if (closestProject === 4 || closestProject === 5) {
            arrowRight.style.opacity = '0';
            arrowRight.style.pointerEvents = 'none';
            arrowRight.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        } else {
            arrowRight.style.opacity = '1';
            arrowRight.style.pointerEvents = 'auto';
            arrowRight.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        }
        
        // Si PROJET 01 (index 0) est centré, cacher la flèche gauche
        if (closestProject === 0) {
            arrowLeft.style.opacity = '0';
            arrowLeft.style.pointerEvents = 'none';
            arrowLeft.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        } else {
            arrowLeft.style.opacity = '1';
            arrowLeft.style.pointerEvents = 'auto';
            arrowLeft.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        }
    }
    
    // Animation loop for stack state
    function animate() {
        if (currentState === 'stack' && !isTransitioning) {
            if (!isHovered) {
                targetX += scrollSpeed;
            }
            
            currentX += (targetX - currentX) * 0.1;
            updateStackPositions();
        }
        
        animationId = requestAnimationFrame(animate);
    }
    
    // Navigation functions
    function navigateLeft() {
        if (currentState === 'stack') {
            targetX -= navigationDistance * 3;
        }
    }
    
    function navigateRight() {
        if (currentState === 'stack') {
            targetX += navigationDistance * 3;
        }
    }
    
    // Transition from stack to grid
    function transitionToGrid() {
        if (isTransitioning || currentState === 'grid') return;
        
        isTransitioning = true;
        
        // Fade out stack items - très doux et progressif
        projectItems.forEach((item, index) => {
            item.style.transition = 'all 2.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            setTimeout(() => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(-50%) scale(0.85)';
            }, index * 50); // Staggered fade out
        });
        
        // After fade out, switch to grid state
        setTimeout(() => {
            container.classList.remove('stack-state');
            container.classList.add('grid-state');
            currentState = 'grid';
            
            // Fade in grid items - très doux et élégant
            const gridItems = grid.querySelectorAll('.project-item');
            gridItems.forEach((item, index) => {
                item.style.opacity = '0';
                item.style.transform = 'none';
                item.style.transition = 'opacity 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                
                setTimeout(() => {
                    item.style.opacity = '1';
                }, index * 200); // Plus espacé pour effet plus doux
            });
            
            // Trigger CTA animation
            const cta = document.querySelector('.projects-cta');
            if (cta) {
                cta.style.opacity = '0';
                cta.style.transform = 'translateX(-50%) translateY(20px)';
                
                setTimeout(() => {
                    cta.style.opacity = '1';
                    cta.style.transform = 'translateX(-50%) translateY(30px)'; // Position finale plus bas
                }, 800); // CTA appears after grid starts
            }
            
            isTransitioning = false;
        }, 2400); // Plus de temps pour le fade out complet
    }
    
    // Intersection Observer for transition trigger
    function setupIntersectionObserver() {
        const lastProject = projectItems[projectItems.length - 1];
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && entry.intersectionRatio > 0.95) {
                    // Attendre encore plus longtemps pour que le projet 6 soit parfaitement visible
                    setTimeout(() => {
                        transitionToGrid();
                        observer.unobserve(entry.target);
                    }, 3500); // 3.5 secondes supplémentaires (1s de plus)
                }
            });
        }, {
            threshold: [0.8, 0.9, 0.95, 1.0],
            rootMargin: '0px'
        });
        
        observer.observe(lastProject);
    }
    
    // Mouse events
    function handleMouseEnter() {
        isHovered = true;
        container.style.cursor = 'grab';
    }
    
    function handleMouseLeave() {
        isHovered = false;
        container.style.cursor = 'default';
    }
    
    // Touch events
    function handleTouchStart(e) {
        isHovered = true;
        e.preventDefault();
    }
    
    function handleTouchEnd() {
        setTimeout(() => {
            isHovered = false;
        }, 1000);
    }
    
    // Event listeners
    if (arrowLeft && arrowRight) {
        arrowLeft.addEventListener('click', navigateLeft);
        arrowRight.addEventListener('click', navigateRight);
    }
    
    projectItems.forEach(item => {
        item.addEventListener('mouseenter', handleMouseEnter);
        item.addEventListener('mouseleave', handleMouseLeave);
        item.addEventListener('touchstart', handleTouchStart, { passive: false });
        item.addEventListener('touchend', handleTouchEnd);
    });
    
    // Resize handler
    window.addEventListener('resize', () => {
        width = container.offsetWidth;
        height = container.offsetHeight;
        if (currentState === 'stack') {
            updateStackPositions();
        }
    });
    
    // Initialize
    function initializeFirstProject() {
        // Calculer la position pour que PROJET 01 soit au centre
        const centerOffset = (width / 2) - (projectWidth / 2);
        currentX = -centerOffset;
        targetX = currentX;
        
        console.log('PROJET 01 initialisé au centre');
        updateStackPositions();
    }
    
    initializeFirstProject();
    animate();
    setupIntersectionObserver();
    
    console.log('Projects Stack-to-Grid Transition: Initialized successfully');
}

// GSAP ScrollTrigger Floating Letters Animation
function initScrollFloat() {
const textEl = document.querySelector('[data-scroll-float]');
if (!textEl) return;

    const text = textEl.textContent;
    textEl.innerHTML = '';

    [...text].forEach((char) => {
        const span = document.createElement('span');
        span.classList.add('char');
        span.innerHTML = char === ' ' ? '&nbsp;' : char;
        textEl.appendChild(span);
    });

    const chars = textEl.querySelectorAll('.char');

    gsap.fromTo(
        chars,
        {
            opacity: 0,
            yPercent: 120,
            scaleY: 2.3,
            scaleX: 0.7,
            transformOrigin: '50% 0%',
        },
        {
            opacity: 1,
            yPercent: 0,
            scaleY: 1,
            scaleX: 1,
            ease: 'back.inOut(2)',
            stagger: 0.05,
            scrollTrigger: {
                trigger: textEl,
                start: 'center bottom+=50%',
                end: 'bottom bottom-=40%',
                scrub: true,
            },
        }
    );
}

// Process Steps Interaction
const processSteps = document.querySelectorAll('.process-step');
if (processSteps.length > 0) {
    // Desktop: Hover interactions handled by CSS
    // Mobile: Tap interactions
    let isMobile = window.innerWidth <= 768;
    
    function handleStepClick(step) {
        if (isMobile) {
            // Close all other steps
            processSteps.forEach(otherStep => {
                if (otherStep !== step) {
                    otherStep.classList.remove('active');
                }
            });
            
            // Toggle current step
            step.classList.toggle('active');
        }
    }
    
    // Add click listeners for mobile
    processSteps.forEach(step => {
        step.addEventListener('click', () => handleStepClick(step));
    });
    
    // Update mobile detection on resize
    window.addEventListener('resize', () => {
        isMobile = window.innerWidth <= 768;
        // Reset active states when switching to desktop
        if (!isMobile) {
            processSteps.forEach(step => step.classList.remove('active'));
        }
    });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Video loading fallback
const heroVideo = document.querySelector('.hero-video');
if (heroVideo) {
    heroVideo.addEventListener('error', function() {
        // Si la vidéo ne charge pas, on peut ajouter un fallback
        console.log('Video loading failed, using fallback background');
        const videoContainer = document.querySelector('.hero-video-container');
        if (videoContainer) {
            videoContainer.style.background = 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)';
        }
    });
}

// Hamburger menu interaction (pour future implémentation)
const hamburgerMenu = document.querySelector('.hamburger-menu');
if (hamburgerMenu) {
    hamburgerMenu.addEventListener('click', function() {
        // À implémenter selon les besoins
        console.log('Menu clicked');
    });
}
