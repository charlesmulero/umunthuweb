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

// Video: Inline YouTube playback
document.addEventListener('DOMContentLoaded', function () {
    const coverTrigger = document.querySelector('.js-story-inline-trigger');
    const inlinePlayer = document.querySelector('.story-inline-player');
    const inlineIframe = document.getElementById('storyInlineIframe');
    const inlineCloseBtn = document.getElementById('storyInlineCloseBtn');
    const navTrigger = document.getElementById('navOurStoryLink');

    if (!coverTrigger || !inlinePlayer || !inlineIframe) return;

    function playInline() {
        coverTrigger.hidden = true;
        inlinePlayer.hidden = false;
        if (inlineIframe.dataset.src) {
            inlineIframe.src = inlineIframe.dataset.src;
        }
    }

    function stopInline() {
        inlineIframe.src = '';
        inlinePlayer.hidden = true;
        coverTrigger.hidden = false;
    }

    coverTrigger.addEventListener('click', playInline);
    coverTrigger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            playInline();
        }
    });

    if (inlineCloseBtn) {
        inlineCloseBtn.addEventListener('click', stopInline);
    }

    if (navTrigger) {
        navTrigger.addEventListener('click', function (e) {
            e.preventDefault();

            const navbarCollapse = document.getElementById('navbarNav');
            if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                if (bsCollapse && typeof bsCollapse.hide === 'function') {
                    bsCollapse.hide();
                } else {
                    navbarCollapse.classList.remove('show');
                }
            }

            const section = document.getElementById('our-story');
            if (section) {
                section.scrollIntoView({ behavior: 'smooth' });
            }
            playInline();
        });
    }
});



(() => {
    // 1. Modal video (who-we-are.html & subpages)
    const storyModal = document.getElementById('storyVideoModal');
    const storyModalIframe = document.getElementById('storyModalIframe');

    if (storyModal && storyModalIframe) {
        storyModal.addEventListener('show.bs.modal', () => {
            const src = storyModalIframe.dataset.src;
            if (src) storyModalIframe.src = src;
        });

        storyModal.addEventListener('hidden.bs.modal', () => {
            storyModalIframe.src = '';
        });
    }

    // 2. Inline story card (index.html)
    const cover = document.querySelector('.story-card-cover');
    const player = document.querySelector('.story-card-player');
    const inlineIframe = document.getElementById('storyInlineIframe');
    const closeBtn = document.getElementById('storyInlineCloseBtn');
    const navStoryLink = document.getElementById('navOurStoryLink');

    const openInlineStory = () => {
        if (!cover || !player || !inlineIframe) return;
        cover.hidden = true;
        player.hidden = false;
        const src = inlineIframe.dataset.src;
        if (src && inlineIframe.src !== src) inlineIframe.src = src;
    };

    const closeInlineStory = () => {
        if (!cover || !player || !inlineIframe) return;
        inlineIframe.src = '';
        player.hidden = true;
        cover.hidden = false;
    };

    document.querySelectorAll('.js-story-inline-trigger').forEach((el) => {
        el.addEventListener('click', openInlineStory);
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openInlineStory();
            }
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeInlineStory);

    if (navStoryLink) {
        navStoryLink.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('our-story')?.scrollIntoView({ behavior: 'smooth' });
            openInlineStory();
        });
    }
})();


/* CONTACT MODAL (add to the end of app.js) */
document.addEventListener('DOMContentLoaded', function () {
    var modalEl = document.getElementById('contactModal');
    var form = document.getElementById('contactForm');
    var status = document.getElementById('contactStatus');
    if (!modalEl || !form) return;

    var TO = 'info@umunthulead.org';

    // Close the mobile menu when the modal opens, and focus the first field
    modalEl.addEventListener('show.bs.modal', function () {
        var nav = document.getElementById('navbarNav');
        if (nav && nav.classList.contains('show')) {
            var inst = bootstrap.Collapse.getInstance(nav);
            if (inst) inst.hide();
        }
    });
    modalEl.addEventListener('shown.bs.modal', function () {
        var first = document.getElementById('contactName');
        if (first) first.focus();
    });
    modalEl.addEventListener('hidden.bs.modal', function () {
        form.reset();
        form.classList.remove('was-validated');
        status.textContent = '';
        status.classList.remove('is-error');
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        status.classList.remove('is-error');

        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            status.textContent = 'Please complete the highlighted fields.';
            status.classList.add('is-error');
            return;
        }

        var name = form.elements.name.value.trim();
        var email = form.elements.email.value.trim();
        var message = form.elements.message.value.trim();

        var subject = 'Website message from ' + name;
        var body = message + '\n\n' + 'Name: ' + name + '\n' + 'Email: ' + email;

        // Opens the visitor's own email app with the message filled in
        window.location.href = 'mailto:' + TO +
            '?subject=' + encodeURIComponent(subject) +
            '&body=' + encodeURIComponent(body);

        status.textContent = 'Opening your email app. Press send there to deliver your message.';
    });
});