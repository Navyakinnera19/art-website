// ═══════════════════════════════════════════════════════════════
//  ARTKART — SCRIPT.JS
// ═══════════════════════════════════════════════════════════════

let cart     = [];
let wishlist = [];

// ── INIT ──
window.onload = function () {
    hideAll();
    showPage('mainPage', 'flex');
};

// ── PAGE NAVIGATION ──
function hideAll() {
    ['mainPage','loginPage','registerPage','storePage','cartPage','forgotPage','wishlistPage']
        .forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.style.display = 'none'; el.classList.remove('page-fade'); }
        });
}

function showPage(id, displayType) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.display = displayType || 'block';
    requestAnimationFrame(() => el.classList.add('page-fade'));
}

function goToLogin()    { hideAll(); showPage('loginPage', 'flex'); }
function goToRegister() { hideAll(); showPage('registerPage', 'flex'); }
function goToForgot()   { hideAll(); showPage('forgotPage', 'flex'); }
function logout()       { hideAll(); showPage('mainPage', 'flex'); }
function goBackToShop() { hideAll(); showPage('storePage', 'block'); initCatNavScroll(); }

function goToCart() {
    hideAll();
    showPage('cartPage', 'block');
    renderCart();
}

// ── AUTH ──
function handleRegister() {
    const user = document.getElementById('regUsername').value.trim();
    const pass = document.getElementById('regPassword').value.trim();
    if (!user || !pass) { showToast('Please fill in all fields.', 'error'); return; }
    localStorage.setItem('user', user);
    localStorage.setItem('pass', pass);
    showToast('Account created! Please sign in.', 'success');
    setTimeout(goToLogin, 1500);
}

function loginUser() {
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value.trim();
    if (user === localStorage.getItem('user') && pass === localStorage.getItem('pass')) {
        showToast('Welcome back, ' + user + '! ✦', 'success');
        setTimeout(() => {
            hideAll();
            showPage('storePage', 'block');
            initCatNavScroll();
        }, 1200);
    } else {
        showToast('Invalid username or password.', 'error');
    }
}

function handleRecovery() {
    const input = document.getElementById('recoveryInput').value.trim();

    if (!input) {
        showToast('Please enter your email or phone number.', 'error');
        return;
    }

    // Check if input looks like a phone number (digits only or starts with +)
    const isPhone = /^\+?\d+$/.test(input.replace(/[\s\-()]/g, ''));

    if (isPhone) {
        // Strip non-digit characters for length check
        const digitsOnly = input.replace(/\D/g, '');
        if (digitsOnly.length !== 10) {
            showToast('Phone number must be exactly 10 digits.', 'error');
            return;
        }
    } else {
        // Basic email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(input)) {
            showToast('Please enter a valid email address.', 'error');
            return;
        }
    }

    showToast('Recovery link sent to: ' + input, 'success');
    setTimeout(goToLogin, 1800);
}

// ── FILTER MENU ──
function toggleMenu() {
    const menu = document.getElementById("filterMenu");
    menu.classList.toggle("active");
}

function resetAllFilters() {
    document.getElementById('priceRange').value      = 1000;
    document.getElementById('priceVal').textContent  = '1000';
    document.getElementById('searchInput').value     = '';
    document.querySelectorAll('.color-filter-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.card').forEach(c => c.style.removeProperty('display'));
    document.querySelectorAll('.category-block').forEach(b => b.style.removeProperty('display'));
    toggleMenu();
    showToast('All filters have been reset.', 'info');
}

function applyFilters() {
    const max = parseInt(document.getElementById('priceRange').value);
    document.getElementById('priceVal').textContent = max;
    document.querySelectorAll('.card').forEach(card => {
        card.style.display = parseInt(card.dataset.price) <= max ? 'block' : 'none';
    });
    syncCategoryVisibility();
}

function filterProducts(categoryId) {
    toggleMenu();
    document.querySelectorAll('.category-block').forEach(block => {
        block.style.display = (categoryId === 'all' || block.id === categoryId) ? 'block' : 'none';
    });
    document.querySelectorAll('.card').forEach(c => c.style.display = 'block');
}

function filterByColor(color, btn) {
    document.querySelectorAll('.color-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.card').forEach(card => {
        card.style.display = (color === 'all' || card.dataset.color === color) ? 'block' : 'none';
    });
    syncCategoryVisibility();
}

function searchProducts() {
    const query = document.getElementById('searchInput').value.toLowerCase().trim();
    document.querySelectorAll('.card').forEach(card => {
        const name = card.querySelector('h4').textContent.toLowerCase();
        card.style.display = name.includes(query) ? 'block' : 'none';
    });
    syncCategoryVisibility();
}

function syncCategoryVisibility() {
    document.querySelectorAll('.category-block').forEach(block => {
        const allHidden = [...block.querySelectorAll('.card')].every(c => c.style.display === 'none');
        block.style.display = allHidden ? 'none' : 'block';
    });
}

// ── STICKY CATEGORY NAV ──
function scrollToSection(id, btn) {
    const section = document.getElementById(id);
    if (!section) return;
    const catNavH = document.getElementById('catNav') ? document.getElementById('catNav').offsetHeight : 0;
    const headerH = document.querySelector('.header') ? document.querySelector('.header').offsetHeight : 0;
    const top = section.getBoundingClientRect().top + window.scrollY - headerH - catNavH - 8;
    window.scrollTo({ top, behavior: 'smooth' });
    document.querySelectorAll('.cat-nav-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
}

// Highlight active tab on scroll
function initCatNavScroll() {
    const sections = ['cat-painting','cat-sketching','cat-craft','cat-studio'];
    const btns = document.querySelectorAll('.cat-nav-btn');
    window.addEventListener('scroll', () => {
        const headerH = (document.querySelector('.header') || {}).offsetHeight || 68;
        const catNavH = (document.getElementById('catNav') || {}).offsetHeight || 48;
        const offset = headerH + catNavH + 20;
        let current = sections[0];
        sections.forEach(id => {
            const el = document.getElementById(id);
            if (el && el.getBoundingClientRect().top <= offset) current = id;
        });
        btns.forEach((btn, i) => {
            btn.classList.toggle('active', sections[i] === current);
        });
    });
}

// ── CART ──
function addToCart(name, price, img) {
    const existing = cart.find(i => i.name === name);
    if (existing) { existing.qty++; }
    else { cart.push({ name, price, img, qty: 1 }); }
    updateCartCount();
    showToast(name + ' added to cart!', 'success');
}

function updateCartCount() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    ['cartCount', 'cartCountWishlist'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = count;
            el.classList.remove('badge-pop');
            void el.offsetWidth;
            el.classList.add('badge-pop');
        }
    });
}

function renderCart() {
    const container = document.getElementById('cartItemsContainer');
    const totalEl   = document.getElementById('cartTotal');
    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = '<p style="color:#a09080; text-align:center; padding:30px 0; font-style:italic;">Your cart is empty.</p>';
    } else {
        container.innerHTML = cart.map((item, i) => {
            total += item.price * item.qty;
            return `
            <div class="cart-row">
                <img src="${item.img}" alt="${item.name}">
                <div style="flex:-1;">
                    <div style="font-weight:600; font-size:14px;">${item.name}</div>
                    <div style="color:var(--teal); font-weight:600; font-size:13px; margin-top:2px;">₹${item.price}</div>
                </div>
                <div style="display:flex; align-items:center; gap:8px; background:var(--white); border:1px solid var(--light-border); border-radius:8px; padding:4px 10px; margin:0 10px;">
                    <button onclick="changeQty(${i},-1)" style="border:none; background:none; cursor:pointer; font-size:18px; color:var(--teal); font-weight:700; line-height:1;">−</button>
                    <span style="font-weight:700; min-width:18px; text-align:center; font-size:14px;">${item.qty}</span>
                    <button onclick="changeQty(${i},1)"  style="border:none; background:none; cursor:pointer; font-size:18px; color:var(--teal); font-weight:700; line-height:1;">+</button>
                </div>
                <button onclick="removeItem(${i})" style="background:none; border:1px solid #e05252; color:#e05252; border-radius:6px; padding:5px 10px; cursor:pointer; font-size:12px; font-weight:600; font-family:'DM Sans',sans-serif; transition:all 0.2s ease;"
                    onmouseover="this.style.background='#e05252';this.style.color='white';"
                    onmouseout="this.style.background='none';this.style.color='#e05252';">Remove</button>
            </div>`;
        }).join('');
        totalEl.textContent = total;
    }
    if (!cart.length) totalEl.textContent = '0';
}

function changeQty(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty < 1) removeItem(index);
    else { renderCart(); updateCartCount(); }
}

function removeItem(index) {
    const name = cart[index].name;
    cart.splice(index, 1);
    renderCart();
    updateCartCount();
    showToast(name + ' removed from cart.', 'error');
}

function clearFullCart() {
    showConfirm('This will remove all items from your cart.', () => {
        cart = [];
        renderCart();
        updateCartCount();
        showToast('Cart cleared.', 'info');
    });
}

// ── WISHLIST ──
function addToWishlist(name, price, img, btn) {
    if (wishlist.find(i => i.name === name)) {
        showToast(name + ' is already in your Wishlist!', 'error');
        return;
    }
    wishlist.push({ name, price, img });
    updateWishlistCount();
    if (btn) { btn.textContent = '♥'; btn.classList.add('wishlisted'); }
    showToast(name + ' added to Wishlist ♡', 'success');
}

function updateWishlistCount() {
    const count = wishlist.length;
    const el = document.getElementById('wishlistCount');
    if (el) {
        el.textContent = count;
        el.classList.remove('badge-pop');
        void el.offsetWidth;
        el.classList.add('badge-pop');
    }
    const pageCount = document.getElementById('wishlistPageCount');
    if (pageCount) pageCount.textContent = count;
}

function goToWishlist() {
    hideAll();
    showPage('wishlistPage', 'block');
    renderWishlistPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderWishlistPage() {
    const container = document.getElementById('wishlistPageContainer');
    const emptyState = document.getElementById('wishlistEmpty');
    const pageCount = document.getElementById('wishlistPageCount');

    if (pageCount) pageCount.textContent = wishlist.length;
    const cartCountEl = document.getElementById('cartCountWishlist');
    if (cartCountEl) cartCountEl.textContent = cart.reduce((s, i) => s + i.qty, 0);

    if (wishlist.length === 0) {
        container.innerHTML = '';
        if (emptyState) emptyState.style.display = 'flex';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';

    container.innerHTML = wishlist.map((item, i) => `
        <div class="wishlist-product-card" id="wcard-${i}">
            <div class="wishlist-card-img-wrap">
                <img src="${item.img}" alt="${item.name}">
                <button class="wishlist-remove-corner-btn" onclick="removeFromWishlist(${i})" title="Remove from wishlist">✕</button>
            </div>
            <div class="wishlist-card-body">
                <div class="wishlist-card-name">${item.name}</div>
                <div class="wishlist-card-price">₹${item.price}</div>
                <div class="wishlist-card-actions">
                    <button class="wishlist-add-cart-btn" onclick="addToCart('${item.name}', ${item.price}, '${item.img}')">Add to Cart</button>
                    <button class="wishlist-remove-btn" onclick="removeFromWishlist(${i})" title="Remove">🗑</button>
                </div>
            </div>
        </div>`).join('');
}

function removeFromWishlist(index) {
    const removedName = wishlist[index].name;
    wishlist.splice(index, 1);
    updateWishlistCount();
    document.querySelectorAll('.wishlist-heart-btn').forEach(btn => {
        const card = btn.closest('.card');
        if (card && card.querySelector('h4').textContent === removedName) {
            btn.textContent = '♡';
            btn.classList.remove('wishlisted');
        }
    });
    renderWishlistPage();
    showToast('Item removed from Wishlist.', 'error');
}

// ═══════════════════════════════════════════════════════════════
//  TOAST NOTIFICATION
// ═══════════════════════════════════════════════════════════════
function showToast(message, type = 'success') {
    document.querySelectorAll('.pro-toast').forEach(t => t.remove());
    const icons  = { success: '✓', error: '✕', info: 'ℹ' };
    const colors = { success: '#2ecc71', error: '#e05252', info: '#4a90d9' };
    const color  = colors[type] || colors.success;
    const toast  = document.createElement('div');
    toast.className = 'pro-toast';
    toast.innerHTML = `
        <div class="pro-toast-bar" style="background:${color};"></div>
        <div class="pro-toast-icon" style="color:${color};">${icons[type] || '✓'}</div>
        <div class="pro-toast-message">${message}</div>
        <button class="pro-toast-close" onclick="this.parentElement.remove()">✕</button>`;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('pro-toast-show'));
    setTimeout(() => {
        toast.classList.remove('pro-toast-show');
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

// ═══════════════════════════════════════════════════════════════
//  CONFIRM DIALOG
// ═══════════════════════════════════════════════════════════════
function showConfirm(message, onConfirm) {
    document.querySelectorAll('.pro-confirm-overlay').forEach(e => e.remove());
    const overlay = document.createElement('div');
    overlay.className = 'pro-confirm-overlay';
    overlay.innerHTML = `
        <div class="pro-confirm-box">
            <button class="pro-confirm-x" onclick="this.closest('.pro-confirm-overlay').remove()">✕</button>
            <div class="pro-confirm-icon">🗑</div>
            <h3 class="pro-confirm-title">Are you sure?</h3>
            <p class="pro-confirm-msg">${message}</p>
            <div class="pro-confirm-actions">
                <button class="pro-confirm-cancel" onclick="this.closest('.pro-confirm-overlay').remove()">Cancel</button>
                <button class="pro-confirm-ok">Yes, Clear</button>
            </div>
        </div>`;
    overlay.querySelector('.pro-confirm-ok').addEventListener('click', () => {
        overlay.remove();
        onConfirm();
    });
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('pro-confirm-show'));
}

// ── CAROUSEL SCROLL ──
function scrollCarousel(id, direction) {
    const track = document.getElementById(id);
    if (!track) return;
    const cardWidth = track.querySelector('.card')?.offsetWidth || 220;
    const scrollAmount = cardWidth + 20;
    track.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
}

// ── BACK TO TOP ──
window.addEventListener('scroll', () => {
    const btn = document.getElementById('backToTopBtn');
    if (btn) btn.style.display = window.scrollY > 300 ? 'block' : 'none';
});

// ── CLOSE FILTER ON OUTSIDE CLICK ──
document.addEventListener('click', (e) => {
    const menu = document.getElementById('filterMenu');
    const menuIcon = document.querySelector('.menu-icon');
    if (menu && menu.style.display === 'block') {
        if (!menu.contains(e.target) && !menuIcon.contains(e.target)) {
            menu.style.display = 'none';
        }
    }
});

function goToHome() {
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("registerPage").style.display = "none";
    document.getElementById("forgotPage").style.display = "none";
    document.getElementById("mainPage").style.display = "flex";
}