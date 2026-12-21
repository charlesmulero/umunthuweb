// Preloader
(function () {
    const pre = document.getElementById('preloader');
    if (!pre) return;

    document.body.classList.add('loading');

    const MIN_TIME = 900;   // minimum display time (ms) so it doesn't flash
    const MAX_TIME = 8000;  // safety: never block the page longer than 8s
    const start = Date.now();
    let done = false;

    function hidePreloader() {
        if (done) return;
        done = true;
        const wait = Math.max(0, MIN_TIME - (Date.now() - start));
        setTimeout(() => {
            pre.classList.add('hide');
            document.body.classList.remove('loading');
            setTimeout(() => pre.remove(), 700);
        }, wait);
    }

    window.addEventListener('load', hidePreloader);
    setTimeout(hidePreloader, MAX_TIME);
})();


document.addEventListener('DOMContentLoaded', function () {
    const container = document.getElementById('teamScrollContainer');
    const dotsContainer = document.getElementById('teamDots');
    if (!container || !dotsContainer) return;

    let animationFrameId = null;
    let isPaused = false;
    const scrollSpeed = 0.6; // Adjust speed here (higher = faster continuous scroll)

    function getStepWidth() {
        return container.clientWidth;
    }

    function getTotalPages() {
        const totalScrollWidth = container.scrollWidth;
        const visibleWidth = container.clientWidth;
        if (totalScrollWidth <= visibleWidth) return 1;
        return Math.ceil((totalScrollWidth - visibleWidth) / visibleWidth) + 1;
    }

    function createDots() {
        dotsContainer.innerHTML = '';
        const pages = getTotalPages();

        if (pages <= 1) return;

        for (let i = 0; i < pages; i++) {
            const dot = document.createElement('button');
            dot.classList.add('team-dot');
            dot.setAttribute('aria-label', 'Go to team page ' + (i + 1));
            if (i === 0) dot.classList.add('active');

            dot.addEventListener('click', function () {
                container.scrollTo({
                    left: i * getStepWidth(),
                    behavior: 'smooth'
                });
            });

            dotsContainer.appendChild(dot);
        }
    }

    function updateActiveDot() {
        const dots = dotsContainer.querySelectorAll('.team-dot');
        if (!dots.length) return;

        const scrollPosition = container.scrollLeft;
        const stepWidth = getStepWidth();
        const activeIndex = Math.min(
            Math.round(scrollPosition / stepWidth),
            dots.length - 1
        );

        dots.forEach((dot, idx) => {
            if (idx === activeIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    // Continuous smooth auto-scroll loop using requestAnimationFrame
    function step() {
        if (!isPaused) {
            container.scrollLeft += scrollSpeed;

            // If it reaches the end, seamlessly loop back to the start
            const maxScrollLeft = container.scrollWidth - container.clientWidth;
            if (container.scrollLeft >= maxScrollLeft - 1) {
                container.scrollLeft = 0;
            }
        }
        animationFrameId = requestAnimationFrame(step);
    }

    // Initialize layout dots
    createDots();

    // Start continuous animation loop
    animationFrameId = requestAnimationFrame(step);

    // Pause auto-scroll on mouse hover
    container.addEventListener('mouseenter', () => { isPaused = true; });
    container.addEventListener('mouseleave', () => { isPaused = false; });
    dotsContainer.addEventListener('mouseenter', () => { isPaused = true; });
    dotsContainer.addEventListener('mouseleave', () => { isPaused = false; });

    // Touch support for mobile devices (pauses on touch)
    container.addEventListener('touchstart', () => { isPaused = true; });
    container.addEventListener('touchend', () => {
        setTimeout(() => { isPaused = false; }, 2500);
    });

    // Update dots on manual scroll
    container.addEventListener('scroll', updateActiveDot);

    // Recalculate dots on window resize
    window.addEventListener('resize', () => {
        createDots();
        updateActiveDot();
    });
});


document.addEventListener('DOMContentLoaded', function () {
    const scrollTopBtn = document.getElementById('scrollTopBtn');

    if (scrollTopBtn) {
        // Show button after scrolling down 300px
        window.addEventListener('scroll', function () {
            if (window.scrollY > 300) {
                scrollTopBtn.classList.add('show');
            } else {
                scrollTopBtn.classList.remove('show');
            }
        });

        // Smooth scroll back to top when clicked
        scrollTopBtn.addEventListener('click', function (e) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});


// Video Modal (YouTube iframe)
document.addEventListener('DOMContentLoaded', function () {
    const triggers = document.querySelectorAll('.js-story-trigger, #storyVideoTrigger');
    const navTrigger = document.getElementById('navOurStoryLink');
    const modal = document.getElementById('storyVideoModal');
    const iframe = document.getElementById('storyModalVideo');

    if (!modal || !iframe) return;

    const closers = modal.querySelectorAll('[data-close-modal]');

    function openModal(e) {
        if (e) e.preventDefault();

        if (iframe.dataset.src) {
            iframe.src = iframe.dataset.src;
        }

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('story-modal-open');

        // Focus the close button for accessibility
        const closeBtn = modal.querySelector('.story-modal-close');
        if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('story-modal-open');

        // Stop YouTube playback immediately
        iframe.src = '';

        // NOTE: trigger.focus() is intentionally omitted to avoid
        // automatically scrolling back to the section on close.
    }

    // 1. Trigger from left button & right cover media
    triggers.forEach(function (el) {
        el.addEventListener('click', openModal);
        if (el.getAttribute('role') === 'button') {
            el.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openModal(e);
                }
            });
        }
    });

    // 2. Trigger from Navbar Dropdown Link
    if (navTrigger) {
        navTrigger.addEventListener('click', function (e) {
            e.preventDefault();

            // Close Bootstrap mobile navbar dropdown if it's open
            const navbarCollapse = document.getElementById('navbarNav');
            if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                if (bsCollapse && typeof bsCollapse.hide === 'function') {
                    bsCollapse.hide();
                } else {
                    navbarCollapse.classList.remove('show');
                }
            }

            openModal(e);
        });
    }

    // 3. Close modal on button / backdrop click
    closers.forEach(function (el) {
        el.addEventListener('click', closeModal);
    });

    // 4. Close modal on ESC key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
            closeModal();
        }
    });
});