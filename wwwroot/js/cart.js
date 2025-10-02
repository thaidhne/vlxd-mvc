// Cmd/Ctrl + K để focus ô tìm kiếm
(function () {
    const input = document.querySelector('.search input');
    window.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault(); if (input) input.focus();
        }
    });
})();

// ===== CART (LIST) =====
(function () {
    const fmt = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    const cartBody = $('#cartBody');
    const empty = $('#empty');
    const cart = $('#cart');

    function priceOf(row) { return Number(row?.dataset.price || 0); }
    function qtyOf(row) {
        const input = row.querySelector('.qty-input');
        let v = Math.max(1, Number(input.value || 1));
        input.value = v; return v;
    }
    function renderRow(row) {
        const price = priceOf(row);
        const qty = qtyOf(row);
        const subtotal = price * qty;
        row.querySelector('.price-text').textContent = fmt.format(price);
        row.querySelector('.subtotal-text').textContent = fmt.format(subtotal);
        return subtotal;
    }

    function refresh() {
        const rows = $$('.cart-row', cartBody);
        if (rows.length === 0) {
            cart.setAttribute('hidden', '');
            empty.setAttribute('aria-hidden', 'false');
            setTotals(0);
            return;
        }
        cart.removeAttribute('hidden');
        empty.setAttribute('aria-hidden', 'true');
        let sum = 0;
        rows.forEach(r => sum += renderRow(r));
        setTotals(sum);
    }

    function setTotals(subtotal) {
        const vat = Math.round(subtotal * 0.10);
        const grand = subtotal + vat;
        $('#tSubtotal').textContent = fmt.format(subtotal);
        $('#tVat').textContent = fmt.format(vat);
        $('#tGrand').textContent = fmt.format(grand);
    }

    // init render
    $$('.cart-row', cartBody).forEach(renderRow);
    refresh();

    // qty +/- & change
    cartBody.addEventListener('click', (e) => {
        const btn = e.target.closest('.qty-btn');
        if (!btn) return;
        const row = e.target.closest('.cart-row');
        const input = row.querySelector('.qty-input');
        let v = Number(input.value || 1);
        if (btn.dataset.action === 'inc') v++;
        if (btn.dataset.action === 'dec') v = Math.max(1, v - 1);
        input.value = v;
        refresh();
    });
    cartBody.addEventListener('change', (e) => {
        if (!e.target.classList.contains('qty-input')) return;
        const row = e.target.closest('.cart-row');
        renderRow(row); refresh();
    });

    // remove
    cartBody.addEventListener('click', (e) => {
        const rm = e.target.closest('.rm');
        if (!rm) return;
        e.preventDefault();
        const row = e.target.closest('.cart-row');
        row.remove(); refresh();
    });

    // voucher demo
    document.getElementById('applyVoucher')?.addEventListener('click', () => {
        alert('Mã ưu đãi sẽ được áp dụng ở bước xác nhận.');
    });
})();

// ===== BUYER FORM =====
(function () {
    const $ = (sel, root = document) => root.querySelector(sel);
    const needVat = $('#needVat');
    const vatFields = $('#vatFields');

    needVat?.addEventListener('change', () => {
        vatFields.classList.toggle('hidden', !needVat.checked);
    });

    function showErr(id, ok) {
        const el = document.querySelector('[data-err="' + id + '"]');
        const field = document.getElementById(id);
        if (!el || !field) return true;
        if (ok) { el.classList.add('hidden'); field.classList.remove('field-error'); return true; }
        el.classList.remove('hidden'); field.classList.add('field-error'); return false;
    }
    function isPhone(s) { return /^[0-9]{9,11}$/.test((s || '').replace(/\D/g, '')); }
    function isEmail(s) { return !s || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s); }

    function validate() {
        const fullName = $('#fullName')?.value.trim();
        const phone = $('#phone')?.value.trim();
        const email = $('#email')?.value.trim();
        const city = $('#city')?.value.trim();
        const address = $('#address')?.value.trim();
        const agree = $('#agree')?.checked;

        let ok = true;
        ok &= showErr('fullName', !!fullName);
        ok &= showErr('phone', isPhone(phone));
        ok &= showErr('email', isEmail(email));
        ok &= showErr('city', !!city);
        ok &= showErr('address', !!address);
        ok &= showErr('agree', !!agree);

        if (needVat?.checked) {
            const companyName = $('#companyName')?.value.trim();
            const taxCode = $('#taxCode')?.value.trim();
            const companyAddr = $('#companyAddr')?.value.trim();
            ok &= showErr('companyName', !!companyName);
            ok &= showErr('taxCode', /^[0-9]{8,14}$/.test(taxCode || ''));
            ok &= showErr('companyAddr', !!companyAddr);
        }
        return !!ok;
    }

    // Place order
    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
        if (!validate()) {
            window.scrollTo({ top: document.querySelector('.buyer').offsetTop - 80, behavior: 'smooth' });
            return;
        }
        const name = document.getElementById('fullName')?.value.trim();
        const phone = document.getElementById('phone')?.value.trim();
        const grand = document.getElementById('tGrand')?.textContent || '';
        alert(`Cảm ơn ${name}! Đơn hàng của bạn đã được ghi nhận.\nTổng tiền: ${grand}\nChúng tôi sẽ liên hệ số ${phone} để xác nhận & hẹn giao.`);
    });
})();
