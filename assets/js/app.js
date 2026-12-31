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

// Team auto-scroll
document.addEventListener('DOMContentLoaded', function () {
    const container = document.getElementById('teamScrollContainer');
    const dotsContainer = document.getElementById('teamDots');
    if (!container || !dotsContainer) return;

    let isPaused = false;
    const scrollSpeed = 0.6; // higher = faster

    function getTotalPages() {
        const total = container.scrollWidth;
        const visible = container.clientWidth;
        if (total <= visible) return 1;
        return Math.ceil((total - visible) / visible) + 1;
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
            dot.addEventListener('click', () => {
                container.scrollTo({ left: i * container.clientWidth, behavior: 'smooth' });
            });
            dotsContainer.appendChild(dot);
        }
    }

    function updateActiveDot() {
        const dots = dotsContainer.querySelectorAll('.team-dot');
        if (!dots.length) return;
        const activeIndex = Math.min(Math.round(container.scrollLeft / container.clientWidth), dots.length - 1);
        dots.forEach((dot, idx) => dot.classList.toggle('active', idx === activeIndex));
    }

    function step() {
        if (!isPaused) {
            container.scrollLeft += scrollSpeed;
            const max = container.scrollWidth - container.clientWidth;
            if (container.scrollLeft >= max - 1) container.scrollLeft = 0;
        }
        requestAnimationFrame(step);
    }

    createDots();
    requestAnimationFrame(step);

    [container, dotsContainer].forEach((el) => {
        el.addEventListener('mouseenter', () => { isPaused = true; });
        el.addEventListener('mouseleave', () => { isPaused = false; });
    });
    container.addEventListener('touchstart', () => { isPaused = true; });
    container.addEventListener('touchend', () => {
        setTimeout(() => { isPaused = false; }, 2500);
    });
    container.addEventListener('scroll', updateActiveDot);
    window.addEventListener('resize', () => {
        createDots();
        updateActiveDot();
    });
});

// Scroll to top
document.addEventListener('DOMContentLoaded', function () {
    const btn = document.getElementById('scrollTopBtn');
    if (!btn) return;

    window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 300));
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});

// Our Story: inline YouTube player (index.html)
document.addEventListener('DOMContentLoaded', function () {
    const cover = document.querySelector('.js-story-inline-trigger');
    const player = document.querySelector('.story-inline-player');
    const iframe = document.getElementById('storyInlineIframe');
    const closeBtn = document.getElementById('storyInlineCloseBtn');
    const navLink = document.getElementById('navOurStoryLink');
    if (!cover || !player || !iframe) return;

    function play() {
        cover.hidden = true;
        player.hidden = false;
        if (iframe.dataset.src) iframe.src = iframe.dataset.src;
    }

    function stop() {
        iframe.src = '';
        player.hidden = true;
        cover.hidden = false;
    }

    cover.addEventListener('click', play);
    cover.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            play();
        }
    });
    if (closeBtn) closeBtn.addEventListener('click', stop);

    if (navLink) {
        navLink.addEventListener('click', (e) => {
            e.preventDefault();
            const nav = document.getElementById('navbarNav');
            if (nav && nav.classList.contains('show')) {
                bootstrap.Collapse.getOrCreateInstance(nav, { toggle: false }).hide();
            }
            document.getElementById('our-story')?.scrollIntoView({ behavior: 'smooth' });
            play();
        });
    }
});

// Our Story: video modal (who-we-are.html and subpages)
(() => {
    const modal = document.getElementById('storyVideoModal');
    const iframe = document.getElementById('storyModalIframe');
    if (!modal || !iframe) return;

    modal.addEventListener('show.bs.modal', () => {
        if (iframe.dataset.src) iframe.src = iframe.dataset.src;
    });
    modal.addEventListener('hidden.bs.modal', () => { iframe.src = ''; });
})();

// Contact modal
document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('contactModal');
    const form = document.getElementById('contactForm');
    const status = document.getElementById('contactStatus');
    if (!modal || !form) return;

    const TO = 'info@umunthulead.org';

    modal.addEventListener('show.bs.modal', () => {
        const nav = document.getElementById('navbarNav');
        if (nav && nav.classList.contains('show')) bootstrap.Collapse.getInstance(nav)?.hide();
    });
    modal.addEventListener('shown.bs.modal', () => {
        document.getElementById('contactFirstName')?.focus();
    });
    modal.addEventListener('hidden.bs.modal', () => {
        form.reset();
        form.classList.remove('was-validated');
        status.textContent = '';
        status.classList.remove('is-error');
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        status.classList.remove('is-error');

        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            status.textContent = 'Please complete the highlighted fields.';
            status.classList.add('is-error');
            return;
        }

        const value = (field) => form.elements[field]?.value.trim() || '';
        const name = `${value('first_name')} ${value('last_name')}`.trim();
        const subject = value('subject') || `Website message from ${name}`;
        const body = `${value('message')}\n\nName: ${name}\nEmail: ${value('email')}`;

        // Opens the visitor's own email app with the message filled in
        window.location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        status.textContent = 'Opening your email app. Press send there to deliver your message.';
    });
});

// Hero slider
(() => {
    const slides = document.querySelectorAll('#hero .hero-slide');
    if (slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let current = 0;

    setInterval(() => {
        if (document.hidden) return;
        slides.forEach(s => s.classList.remove('is-leaving'));
        slides[current].classList.replace('is-active', 'is-leaving');
        slides[current].setAttribute('aria-hidden', 'true');
        current = (current + 1) % slides.length;
        slides[current].classList.add('is-active');
        slides[current].removeAttribute('aria-hidden');
    }, 7000);
})();