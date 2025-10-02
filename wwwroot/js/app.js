// Open search with Cmd/Ctrl+K
const input = document.querySelector('.search input');
window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (input) input.focus();
    }
});

// Mobile nav & submenu toggles
const nav = document.querySelector('.nav-inner');
const mobileToggle = document.getElementById('mobileToggle');
if (mobileToggle) {
    mobileToggle.addEventListener('click', (e) => {
        e.preventDefault();
        nav && nav.classList.toggle('open');
    });
}

// Toggle submenu on mobile
document.querySelectorAll('.has-sub > a').forEach((a) => {
    a.addEventListener('click', (e) => {
        if (window.matchMedia('(max-width: 960px)').matches) {
            e.preventDefault();
            const parent = a.parentElement;
            parent && parent.classList.toggle('open');
        }
    });
});
