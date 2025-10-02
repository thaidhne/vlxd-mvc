(function () {
    const fmt = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

    // ===== dữ liệu mẫu (có category/brand/sku/price) =====
    const all = [
        { id: 'sp-1', name: 'Thép cây D10 CB300-V – 11.7m', brand: 'Hòa Phát', sku: 'HP-D10-117', price: 129000, old: 145000, img: 'https://images.unsplash.com/photo-1541976590-713941681591?q=80&w=1200&auto=format&fit=crop', cat: 'Sắt thép' },
        { id: 'sp-2', name: 'Xi măng PCB40 – Bao 50kg', brand: 'Hà Tiên', sku: 'HT-PCB40-50', price: 92500, img: 'https://images.unsplash.com/photo-1581093588401-16e2aa7f7c2a?q=80&w=1200&auto=format&fit=crop', cat: 'Xi măng' },
        { id: 'sp-3', name: 'Ống PVC Ø90 – PN10 (4m)', brand: 'Bình Minh', sku: 'BM-PVC90-PN10', price: 89000, img: 'https://images.unsplash.com/photo-1607948896338-78d0a6aab0cf?q=80&w=1200&auto=format&fit=crop', cat: 'Ống nước' },
        { id: 'sp-4', name: 'Sơn ngoại thất Jotashield 5L', brand: 'Jotun', sku: 'JT-JS-5L', price: 650000, img: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1200&auto=format&fit=crop', cat: 'Sơn' },
        { id: 'sp-5', name: 'Thép tấm CT3 dày 6ly', brand: 'Pomina', sku: 'PM-TAM-CT3-6', price: 1120000, img: 'https://images.unsplash.com/photo-1581090126866-7e7d4a3aa6f5?q=80&w=1200&auto=format&fit=crop', cat: 'Sắt thép' },
        { id: 'sp-6', name: 'Gạch granite 60x60 chống trầy', brand: 'Prime', sku: 'PR-GR-6060', price: 215000, img: 'https://images.unsplash.com/photo-1582582621959-48d0f6f14f1d?q=80&w=1200&auto=format&fit=crop', cat: 'Gạch ốp lát' },
        { id: 'sp-7', name: 'Sơn lót kháng kiềm 18L', brand: 'Kova', sku: 'KV-PRIMER-18', price: 980000, img: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1200&auto=format&fit=crop', cat: 'Sơn' },
        { id: 'sp-8', name: 'CB tép đồng Cadivi 2x2.5', brand: 'Cadivi', sku: 'CD-2X25', price: 1250000, img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop', cat: 'Thiết bị điện' }
    ];
    const categories = [...new Set(all.map(p => p.cat))];
    const brands = [...new Set(all.map(p => p.brand))];

    // ===== state =====
    const state = { q: '', cat: null, brands: new Set(), min: null, max: null, sort: 'featured', page: 1, pageSize: 16 };

    // ===== DOM =====
    const grid = $('#grid'), stats = $('#stats'), empty = $('#empty');
    const catList = $('#catList'), brandList = $('#brandList');
    const q = $('#q'), minI = $('#minPrice'), maxI = $('#maxPrice');
    const sort = $('#sort'), prev = $('#prev'), next = $('#next'), pageInfo = $('#pageInfo'), pageSize = $('#pageSize');

    // render sidebar items
    function renderSidebar() {
        catList.innerHTML = `<a href="#" data-cat="">Tất cả <span>${all.length}</span></a>` +
            categories.map(c => `<a href="#" data-cat="${escapeHtml(c)}">${escapeHtml(c)} <span>${all.filter(x => x.cat === c).length}</span></a>`).join('');
        catList.addEventListener('click', (e) => {
            const a = e.target.closest('a[data-cat]'); if (!a) return;
            e.preventDefault();
            state.cat = a.dataset.cat || null; state.page = 1; highlightCats(); render();
        });
        function highlightCats() {
            $$('#catList a').forEach(a => a.style.background = '');
            const sel = $(`#catList a[data-cat="${cssSel(state.cat || '')}"]`);
            (sel || $('#catList a[data-cat=""]')).style.background = 'var(--blue-100)';
        }
        highlightCats();

        brandList.innerHTML = brands.map(b => `
      <label class="row"><input type="checkbox" value="${escapeHtml(b)}"/> <span>${escapeHtml(b)}</span></label>
    `).join('');
        brandList.addEventListener('change', () => {
            state.brands = new Set($$('#brandList input:checked').map(i => i.value));
            state.page = 1; render();
        });
    }

    // build product card
    function cardOf(p) {
        const el = document.createElement('article'); el.className = 'card';
        el.innerHTML = `
      <div class="thumb">${p.img ? `<img loading="lazy" src="${p.img}" alt="${escapeHtml(p.name)}">` : '&nbsp;'}</div>
      <div class="body">
        <div class="brand">${escapeHtml(p.brand)} • ${escapeHtml(p.cat)}</div>
        <div class="name">${escapeHtml(p.name)}</div>
        <div class="meta"><span>SKU: ${escapeHtml(p.sku)}</span></div>
        <div class="price">
          <div class="strong">${fmt.format(p.price)}</div>
          ${p.old ? `<div class="del">${fmt.format(p.old)}</div>` : ''}
        </div>
        <div class="actions">
          <button class="btn" data-action="quote" data-id="${p.id}">Báo giá</button>
          <button class="primary" data-action="add" data-id="${p.id}">Thêm giỏ</button>
        </div>
      </div>`;
        return el;
    }

    // main render
    function render() {
        // filter
        let list = all.filter(p => {
            const txt = `${p.name} ${p.brand} ${p.sku}`.toLowerCase();
            const okText = !state.q || txt.includes(state.q.toLowerCase());
            const okCat = !state.cat || p.cat === state.cat;
            const okBrand = !state.brands.size || state.brands.has(p.brand);
            const okMin = state.min == null || p.price >= state.min;
            const okMax = state.max == null || p.price <= state.max;
            return okText && okCat && okBrand && okMin && okMax;
        });

        // sort
        list.sort((a, b) => {
            switch (state.sort) {
                case 'priceAsc': return a.price - b.price;
                case 'priceDesc': return b.price - a.price;
                case 'nameAsc': return a.name.localeCompare(b.name, 'vi');
                case 'nameDesc': return b.name.localeCompare(a.name, 'vi');
                default: return 0;
            }
        });

        // paging
        const total = list.length, pages = Math.max(1, Math.ceil(total / state.pageSize));
        state.page = Math.min(Math.max(1, state.page), pages);
        const start = (state.page - 1) * state.pageSize;
        const items = list.slice(start, start + state.pageSize);

        // ui
        stats.textContent = total ? `Tìm thấy ${total} sản phẩm` : '';
        grid.innerHTML = ''; items.forEach(p => grid.appendChild(cardOf(p)));
        empty.hidden = !!total;
        prev.disabled = state.page <= 1; next.disabled = state.page >= pages;
        pageInfo.textContent = `Trang ${state.page}/${pages}`;
    }

    // helpers
    function escapeHtml(s) { return (s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
    function cssSel(s) { return s.replace(/["\\]/g, '\\$&'); }

    // events
    $('#btnSearch').addEventListener('click', () => { state.q = q.value.trim(); state.page = 1; render(); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#btnSearch').click(); } });
    $('#btnPrice').addEventListener('click', () => { state.min = minI.value ? +minI.value : null; state.max = maxI.value ? +maxI.value : null; state.page = 1; render(); });
    $('#btnResetPrice').addEventListener('click', () => { minI.value = ''; maxI.value = ''; state.min = state.max = null; state.page = 1; render(); });
    $$('.chip').forEach(ch => ch.addEventListener('click', () => {
        $$('.chip').forEach(x => x.classList.remove('active')); ch.classList.add('active');
        minI.value = ch.dataset.min || ''; maxI.value = ch.dataset.max || ''; $('#btnPrice').click();
    }));
    sort.addEventListener('change', () => { state.sort = sort.value; state.page = 1; render(); });
    $('#btnResetAll').addEventListener('click', () => {
        state.q = ''; q.value = '';
        state.cat = null; $$('#catList a').forEach(a => a.style.background = ''); $('#catList a[data-cat=""]').style.background = 'var(--blue-100)';
        state.brands = new Set(); $$('#brandList input').forEach(i => i.checked = false);
        state.min = state.max = null; minI.value = ''; maxI.value = ''; $$('.chip').forEach(x => x.classList.remove('active'));
        state.sort = 'featured'; sort.value = 'featured';
        state.page = 1; render();
    });
    prev.addEventListener('click', () => { if (state.page > 1) { state.page--; render(); } });
    next.addEventListener('click', () => { state.page++; render(); });
    pageSize.addEventListener('change', () => { state.pageSize = +pageSize.value || 16; state.page = 1; render(); });

    // grid action demo
    grid.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]'); if (!btn) return;
        const id = btn.dataset.id; const p = all.find(x => x.id === id); if (!p) return;
        if (btn.dataset.action === 'quote') alert(`Báo giá: ${p.name} — ${fmt.format(p.price)}`);
        if (btn.dataset.action === 'add') alert(`Đã thêm vào giỏ: ${p.name}`);
    });

    // init
    renderSidebar(); render();
})();