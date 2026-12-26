/* Shared theme and motion preferences. Runs before CSS to avoid a theme flash. */
(() => {
    'use strict';
    const root = document.documentElement;
    const storageKey = 'arpavibe-theme';
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let preference = null;
    try {
        const saved = localStorage.getItem(storageKey);
        if (saved === 'dark' || saved === 'light') preference = saved;
    } catch (_) { /* private browsers may disable storage */ }
    let timer;
    const systemTheme = () => system.matches ? 'dark' : 'light';
    const updateMeta = theme => {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = theme === 'dark' ? '#0e1625' : '#f8fafc';
    };
    function applyTheme(theme, animate = false) {
        clearTimeout(timer);
        if (animate && !reduced.matches) {
            root.setAttribute('data-theme-transition', '');
            timer = setTimeout(() => root.removeAttribute('data-theme-transition'), 280);
        } else root.removeAttribute('data-theme-transition');
        root.dataset.theme = theme;
        updateMeta(theme);
        document.querySelectorAll('[data-theme-toggle]').forEach(button => {
            button.setAttribute('aria-pressed', String(theme === 'dark'));
            button.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
            button.hidden = false;
        });
    }
    applyTheme(preference || systemTheme());
    document.addEventListener('DOMContentLoaded', () => {
        applyTheme(preference || systemTheme());
        document.querySelectorAll('[data-theme-toggle]').forEach(button => {
            button.addEventListener('click', () => {
                preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
                try { localStorage.setItem(storageKey, preference); } catch (_) {}
                applyTheme(preference, true);
            });
        });
        if ('IntersectionObserver' in window && !reduced.matches) {
            // Content remains visible even if JS fails. Animate only small blocks once.
            const observer = new IntersectionObserver(entries => {
                entries.forEach(({target, isIntersecting}) => {
                    if (!isIntersecting) return;
                    observer.unobserve(target);
                    if (reduced.matches || !target.animate) return;
                    target.animate([
                        { opacity: .7, transform: 'translateY(9px)' },
                        { opacity: 1, transform: 'translateY(0)' }
                    ], { duration: 340, easing: 'cubic-bezier(.22,.7,.2,1)', fill: 'none' });
                });
            }, { threshold: .12 });
            document.querySelectorAll('.section-header, .feature-card, .overview-card, .showcase-item, .entry').forEach(node => {
                if (node.getBoundingClientRect().top >= innerHeight) observer.observe(node);
            });
        }
    });
    const onSystemChange = () => { if (!preference) applyTheme(systemTheme()); };
    if (system.addEventListener) system.addEventListener('change', onSystemChange);
    else if (system.addListener) system.addListener(onSystemChange);
    window.addEventListener('storage', event => {
        if (event.key !== storageKey && event.key !== null) return;
        preference = event.newValue === 'dark' || event.newValue === 'light' ? event.newValue : null;
        applyTheme(preference || systemTheme());
    });
})();
