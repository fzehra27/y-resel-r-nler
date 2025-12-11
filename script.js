// ===== DATA =====
let productsData = []; // Will be loaded from backend
const API_BASE = 'http://localhost:4000';

const regionsData = [
    {
        id: "ege",
        name: "Ege Bölgesi",
        description: "Zeytinyağları, otlar, incir, üzüm ve deniz ürünleriyle ünlü",
        productsCount: 3,
        image: "resimler/ege.jpg",
        color: "#3498db"
    },
    {
        id: "karadeniz",
        name: "Karadeniz Bölgesi",
        description: "Çay, fındık, hamsi, mısır ve bal çeşitleriyle ünlü",
        productsCount: 2,
        image: "resimler/karadeniz.jpg",
        color: "#27ae60"
    },
    {
        id: "akdeniz",
        name: "Akdeniz Bölgesi",
        description: "Narenciye, bal, tahin, pekmez ve baharatlarıyla ünlü",
        productsCount: 2,
        image: "resimler/akdeniz.jpg",
        color: "#e74c3c"
    },
    {
        id: "marmara",
        name: "Marmara Bölgesi",
        description: "Peynir çeşitleri, zeytin, ayçiçeği ve şarküteri ürünleriyle ünlü",
        productsCount: 1,
        image: "resimler/marmara.jpg",
        color: "#9b59b6"
    },
    {
        id: "iç anadolu",
        name: "İç Anadolu",
        description: "Bulgur, mantı, pastırma, sucuk ve tahıl ürünleriyle ünlü",
        productsCount: 1,
        image: "resimler/icanadolu.jpg",
        color: "#f39c12"
    },
    {
        id: "doğu",
        name: "Doğu Anadolu",
        description: "Bal, kaymak, otlu peynir, balık ve et ürünleriyle ünlü",
        productsCount: 2,
        image: "resimler/dogu.jpg",
        color: "#8e44ad"
    },
    {
        id: "güneydoğu",
        name: "Güneydoğu Anadolu",
        description: "Antep fıstığı, baklava, biber, baharat ve kuru meyvelerle ünlü",
        productsCount: 1,
        image: "resimler/guneydogu.jpg",
        color: "#d35400"
    }
];

// ===== STATE =====
let cart = [];
let favorites = [];
let currentUser = null;

// Backend API helper
async function apiRequest(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });
    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || 'İstek başarısız');
    }
    return res.json();
}

// Local fallback products (backend kapalıysa)
const defaultProducts = [
    {
        id: 1,
        name: "Antep Fıstıklı Baklava",
        region: "güneydoğu",
        price: 189.90,
        image: "resimler/baklava.jpg",
        description: "Gerçek Gaziantep fıstığı ile yapılmış, incecik yufkalardan özenle hazırlanmış baklava.",
        isFavorite: false,
        isBestSeller: true,
        badge: "Çok Satan"
    },
    {
        id: 2,
        name: "Trabzon Hamsisi",
        region: "karadeniz",
        price: 45.50,
        image: "resimler/hamsi.jpg",
        description: "Karadeniz'in meşhur hamsisi, özel baharatlarla marine edilmiş.",
        isFavorite: false,
        isBestSeller: true,
        badge: "Yeni"
    },
    {
        id: 3,
        name: "İzmir Çiğdem Tatlısı",
        region: "ege",
        price: 32.90,
        image: "resimler/cigdem.jpg",
        description: "İzmir'in meşhur çiğdem çiçeği ile tatlandırılmış geleneksel tatlı.",
        isFavorite: false,
        isBestSeller: true,
        badge: "Özel"
    },
    {
        id: 4,
        name: "Kayseri Pastırması",
        region: "iç anadolu",
        price: 165.00,
        image: "resimler/pastirma.jpg",
        description: "Kayseri'nin meşhur pastırması, özel baharatlarla ve geleneksel yöntemlerle hazırlanmış.",
        isFavorite: false,
        isBestSeller: false,
        badge: "Geleneksel"
    },
    {
        id: 5,
        name: "Adana Biber Salçası",
        region: "akdeniz",
        price: 28.50,
        image: "resimler/salca.jpg",
        description: "Adana'nın acı biberlerinden özenle hazırlanmış, doğal salça.",
        isFavorite: false,
        isBestSeller: true,
        badge: "Doğal"
    }
];

// ===== DOM ELEMENTS =====
const DOM = {
    // Main pages
    mainContent: document.getElementById('mainContent'),
    favoritesPage: document.getElementById('favoritesPage'),
    cartPage: document.getElementById('cartPage'),
    authPage: document.getElementById('authPage'),
    
    // Navigation
    navMenu: document.getElementById('navMenu'),
    mobileToggle: document.getElementById('mobileToggle'),
    navLinks: document.querySelectorAll('.nav-link'),
    
    // Search
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    
    // Action buttons
    favoritesBtn: document.getElementById('favoritesBtn'),
    cartBtn: document.getElementById('cartBtn'),
    userBtn: document.getElementById('userBtn'),
    
    // Badges
    favoritesBadge: document.getElementById('favoritesBadge'),
    cartBadge: document.getElementById('cartBadge'),
    
    // Regions
    regionsGrid: document.getElementById('regionsGrid'),
    
    // Carousel
    carouselTrack: document.getElementById('carouselTrack'),
    carouselPrev: document.getElementById('carouselPrev'),
    carouselNext: document.getElementById('carouselNext'),
    
    // Products
    productsGrid: document.getElementById('productsGrid'),
    
    // Favorites
    favoritesGrid: document.getElementById('favoritesGrid'),
    emptyFavorites: document.getElementById('emptyFavorites'),
    
    // Cart
    cartItems: document.getElementById('cartItems'),
    cartSummary: document.getElementById('cartSummary'),
    emptyCart: document.getElementById('emptyCart'),
    subtotal: document.getElementById('subtotal'),
    shipping: document.getElementById('shipping'),
    total: document.getElementById('total'),
    checkoutBtn: document.getElementById('checkoutBtn'),
    
    // Auth
    loginTab: document.getElementById('loginTab'),
    registerTab: document.getElementById('registerTab'),
    loginForm: document.getElementById('loginForm'),
    registerForm: document.getElementById('registerForm'),
    
    // Footer links
    faqLink: document.getElementById('faqLink'),
    deliveryLink: document.getElementById('deliveryLink'),
    privacyLink: document.getElementById('privacyLink'),
    
    // Modals
    faqModal: document.getElementById('faqModal'),
    deliveryModal: document.getElementById('deliveryModal'),
    privacyModal: document.getElementById('privacyModal'),
    closeFaqModal: document.getElementById('closeFaqModal'),
    closeDeliveryModal: document.getElementById('closeDeliveryModal'),
    closePrivacyModal: document.getElementById('closePrivacyModal'),
    
    // Other
    backToTop: document.getElementById('backToTop'),
    contactForm: document.getElementById('contactForm'),
    newsletterEmail: document.getElementById('newsletterEmail')
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

async function initApp() {
    // Load from localStorage
    loadFromStorage();

    // Fetch products from backend
    try {
        const res = await apiRequest('/products');
        productsData = res.products && res.products.length ? res.products : defaultProducts;
    } catch (error) {
        console.error('Ürünler alınamadı, yerel veri kullanılacak:', error);
        productsData = defaultProducts;
    }
    
    // Render all components
    renderRegions();
    renderBestSellers();
    renderAllProducts();
    
    // Initialize event listeners
    initEventListeners();
    
    // Initialize countdown
    initCountdown();
    
    // Initialize scroll effects
    initScrollEffects();
    
    // Update badges
    updateBadges();
    
    // Load user dashboard if logged in
    if (currentUser && currentUser.id) {
        loadUserDashboard();
    }
}

// ===== PAGE MANAGEMENT =====
function showMainPage() {
    DOM.mainContent.style.display = 'block';
    DOM.favoritesPage.classList.add('page-hidden');
    DOM.cartPage.classList.add('page-hidden');
    DOM.authPage.classList.add('page-hidden');
    
    // Update navigation
    DOM.navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === 'home') {
            link.classList.add('active');
        }
    });
    
    // Scroll to top
    window.scrollTo(0, 0);
}

function showFavoritesPage() {
    DOM.mainContent.style.display = 'none';
    DOM.favoritesPage.classList.remove('page-hidden');
    DOM.cartPage.classList.add('page-hidden');
    DOM.authPage.classList.add('page-hidden');
    
    // Update navigation
    DOM.navLinks.forEach(link => link.classList.remove('active'));
    
    renderFavorites();
    window.scrollTo(0, 0);
}

function showCartPage() {
    DOM.mainContent.style.display = 'none';
    DOM.favoritesPage.classList.add('page-hidden');
    DOM.cartPage.classList.remove('page-hidden');
    DOM.authPage.classList.add('page-hidden');
    
    // Update navigation
    DOM.navLinks.forEach(link => link.classList.remove('active'));
    
    renderCart();
    window.scrollTo(0, 0);
}

function showAuthPage() {
    DOM.mainContent.style.display = 'none';
    DOM.favoritesPage.classList.add('page-hidden');
    DOM.cartPage.classList.add('page-hidden');
    DOM.authPage.classList.remove('page-hidden');
    
    // Hide user dashboard if visible
    const userDashboard = document.getElementById('userDashboardPage');
    if (userDashboard) {
        userDashboard.classList.add('page-hidden');
    }
    
    // Update navigation
    DOM.navLinks.forEach(link => link.classList.remove('active'));
    
    window.scrollTo(0, 0);
}

function showUserDashboard(tab = 'profile') {
    DOM.mainContent.style.display = 'none';
    DOM.favoritesPage.classList.add('page-hidden');
    DOM.cartPage.classList.add('page-hidden');
    DOM.authPage.classList.add('page-hidden');
    
    const userDashboard = document.getElementById('userDashboardPage');
    if (userDashboard) {
        userDashboard.classList.remove('page-hidden');
        
        // Switch to specified tab
        if (tab) {
            switchDashboardTab(tab);
        }
    }
    
    // Update navigation
    DOM.navLinks.forEach(link => link.classList.remove('active'));
    
    // Load dashboard data
    loadUserDashboard();
    
    window.scrollTo(0, 0);
}

function switchDashboardTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.dashboard-tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab
    const selectedTab = document.getElementById(`tab${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Update tab buttons
    document.querySelectorAll('.dashboard-tab').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });
}

async function loadUserDashboard() {
    if (!currentUser || !currentUser.id) return;
    
    try {
        // Load user profile from local state (already in currentUser)
        document.getElementById('profileName').value = currentUser.name || '';
        document.getElementById('profileEmail').value = currentUser.email || '';
        document.getElementById('profilePhone').value = currentUser.phone || '';
        
        // Load user orders
        const res = await apiRequest(`/orders/user/${currentUser.id}`);
        renderUserOrders(res.orders || []);
        
    } catch (error) {
        console.error('Dashboard yüklenirken hata:', error);
    }
}

function renderUserOrders(orders) {
    const container = document.getElementById('userOrdersList');
    
    if (orders.length === 0) {
        container.innerHTML = '<p class="empty-message">Henüz siparişiniz yok</p>';
        return;
    }
    
    container.innerHTML = orders.map(order => {
        const statusClass = `status-${order.status}`;
        const statusText = {
            pending: 'Beklemede',
            processing: 'İşleniyor',
            shipped: 'Kargoda',
            delivered: 'Teslim Edildi',
            cancelled: 'İptal Edildi'
        }[order.status] || order.status;
        
        return `
            <div class="order-item" style="padding: 20px; background: #f9f9f9; border-radius: 8px; margin-bottom: 15px;">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                    <div>
                        <h4 style="margin-bottom: 5px;">Sipariş #${order.id}</h4>
                        <p style="color: #666; font-size: 0.9rem;">${new Date(order.orderDate).toLocaleDateString('tr-TR')}</p>
                    </div>
                    <span class="status-badge ${statusClass}" style="padding: 5px 12px; border-radius: 20px; font-size: 0.85rem;">${statusText}</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <p style="color: #666; font-size: 0.9rem;">${order.items.length} ürün</p>
                    </div>
                    <div style="font-size: 1.2rem; font-weight: 600; color: var(--primary);">
                        ₺${order.total.toFixed(2)}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function updateUserButton() {
    const userBtn = document.getElementById('userBtn');
    if (currentUser && currentUser.id) {
        userBtn.onclick = () => showUserDashboard();
        userBtn.title = currentUser.name || 'Hesabım';
    } else {
        userBtn.onclick = () => showAuthPage();
        userBtn.title = 'Giriş Yap';
    }
}

function logoutUser() {
    if (confirm('Çıkış yapmak istediğinize emin misiniz?')) {
        currentUser = null;
        localStorage.removeItem('yoreselUser');
        updateUserButton();
        showMainPage();
        showNotification('Başarıyla çıkış yapıldı.');
    }
}

// ===== NAVIGATION SCROLL FUNCTIONS =====
function handleNavLinkClick(e, link) {
    e.preventDefault();
    const section = link.getAttribute('data-section');
    
    if (section === 'home' || section === 'regions' || section === 'bestsellers' || 
        section === 'products' || section === 'about' || section === 'contact') {
        showMainPage();
        
        // Update active state
        DOM.navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        // Scroll to section
        scrollToSection(section);
        
        // Close mobile menu if open
        if (window.innerWidth <= 992) {
            toggleMobileMenu();
        }
    }
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const offsetTop = section.offsetTop - 80;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

// ===== RENDER FUNCTIONS =====
function renderRegions() {
    DOM.regionsGrid.innerHTML = '';
    
    regionsData.forEach(region => {
        const regionCard = document.createElement('div');
        regionCard.className = 'region-card';
        regionCard.style.border = `3px solid ${region.color}`;
        regionCard.innerHTML = `
            <img src="${region.image}" alt="${region.name}" class="region-image" loading="lazy">
            <div class="region-overlay">
                <h3 class="region-name">${region.name}</h3>
                <p class="region-desc">${region.description}</p>
                <span class="region-badge">${region.productsCount} Ürün</span>
            </div>
        `;
        
        regionCard.addEventListener('click', () => {
            filterProductsByRegion(region.id);
            scrollToSection('products');
        });
        
        DOM.regionsGrid.appendChild(regionCard);
    });
}

function renderBestSellers() {
    DOM.carouselTrack.innerHTML = '';
    
    const bestSellers = productsData.filter(product => product.isBestSeller);
    
    bestSellers.forEach(product => {
        const carouselItem = createProductCard(product, 'carousel');
        DOM.carouselTrack.appendChild(carouselItem);
    });
    
    initCarousel();
}

function renderAllProducts() {
    DOM.productsGrid.innerHTML = '';
    
    // Add more products for demonstration
    const allProducts = [...productsData];
    for (let i = 0; i < 5; i++) {
        allProducts.push({...productsData[i % productsData.length], id: productsData.length + i + 1});
    }
    
    allProducts.forEach(product => {
        const masonryItem = createProductCard(product, 'masonry');
        DOM.productsGrid.appendChild(masonryItem);
    });
    
    attachProductEventListeners();
}

function createProductCard(product, type = 'masonry') {
    const card = document.createElement('div');
    card.className = type === 'carousel' ? 'carousel-item' : 'masonry-item';
    card.dataset.id = product.id;
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        </div>
        <div class="product-info">
            <span class="product-region">
                <i class="fas fa-map-marker-alt"></i>
                ${product.region.toUpperCase()}
            </span>
            <h3 class="product-title">${product.name}</h3>
            <p class="product-desc">${product.description}</p>
            <div class="product-footer">
                <div class="product-price">₺${product.price.toFixed(2)}</div>
                <div class="product-actions">
                    <button class="action-btn favorite-btn ${product.isFavorite ? 'active' : ''}" 
                            data-id="${product.id}" 
                            aria-label="Favorilere ekle">
                        <i class="fas fa-heart"></i>
                    </button>
                    <button class="action-btn cart-add-btn" 
                            data-id="${product.id}"
                            aria-label="Sepete ekle">
                        <i class="fas fa-cart-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return card;
}

function renderFavorites() {
    DOM.favoritesGrid.innerHTML = '';
    
    if (favorites.length === 0) {
        DOM.emptyFavorites.style.display = 'block';
        DOM.favoritesGrid.style.display = 'none';
        return;
    }
    
    DOM.emptyFavorites.style.display = 'none';
    DOM.favoritesGrid.style.display = 'grid';
    
    favorites.forEach(fav => {
        const product = productsData.find(p => p.id === fav.id);
        if (product) {
            const favoriteItem = createProductCard(product, 'masonry');
            DOM.favoritesGrid.appendChild(favoriteItem);
        }
    });
    
    attachProductEventListeners();
}

function renderCart() {
    DOM.cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        DOM.emptyCart.style.display = 'block';
        DOM.cartSummary.style.display = 'none';
        DOM.cartItems.style.display = 'none';
        return;
    }
    
    DOM.emptyCart.style.display = 'none';
    DOM.cartSummary.style.display = 'block';
    DOM.cartItems.style.display = 'block';
    
    let subtotal = 0;
    
    cart.forEach(item => {
        const product = productsData.find(p => p.id === item.id);
        if (product) {
            const itemTotal = product.price * item.quantity;
            subtotal += itemTotal;
            
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.dataset.id = product.id;
            cartItem.innerHTML = `
                <img src="${product.image}" alt="${product.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <h3 class="cart-item-title">${product.name}</h3>
                    <p class="cart-item-desc">${product.description}</p>
                    <div class="cart-item-price">₺${itemTotal.toFixed(2)}</div>
                </div>
                <div class="cart-item-actions">
                    <div class="quantity-control">
                        <button class="quantity-btn decrease-btn" data-id="${product.id}">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn increase-btn" data-id="${product.id}">+</button>
                    </div>
                    <button class="remove-btn remove-cart-btn" data-id="${product.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            DOM.cartItems.appendChild(cartItem);
        }
    });
    
    // Calculate shipping
    const shipping = subtotal >= 200 ? 0 : 19.99;
    const total = subtotal + shipping;
    
    // Update summary
    DOM.subtotal.textContent = `₺${subtotal.toFixed(2)}`;
    DOM.shipping.textContent = shipping === 0 ? 'Ücretsiz' : `₺${shipping.toFixed(2)}`;
    DOM.total.textContent = `₺${total.toFixed(2)}`;
    
    // Attach cart event listeners
    attachCartEventListeners();
}

// ===== EVENT LISTENERS =====
function initEventListeners() {
    // Mobile menu toggle
    DOM.mobileToggle.addEventListener('click', toggleMobileMenu);

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!DOM.navMenu.contains(e.target) && !DOM.mobileToggle.contains(e.target)) {
            DOM.navMenu.classList.remove('active');
            DOM.mobileToggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
    });

    // Nav links - FIXED: Added proper click handlers
    DOM.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            handleNavLinkClick(e, link);
        });
    });

    // Search functionality
    DOM.searchBtn.addEventListener('click', performSearch);
    DOM.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    // Action buttons
    DOM.favoritesBtn.addEventListener('click', showFavoritesPage);
    DOM.cartBtn.addEventListener('click', showCartPage);
    updateUserButton();
    
    // User dashboard tabs
    document.querySelectorAll('.dashboard-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            switchDashboardTab(tab.dataset.tab);
        });
    });
    
    // Profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!currentUser || !currentUser.id) return;
            
            try {
                await updateUser(currentUser.id, {
                    name: document.getElementById('profileName').value,
                    email: document.getElementById('profileEmail').value,
                    phone: document.getElementById('profilePhone').value
                });
                
                currentUser.name = document.getElementById('profileName').value;
                currentUser.email = document.getElementById('profileEmail').value;
                currentUser.phone = document.getElementById('profilePhone').value;
                saveToStorage();
                updateUserButton();
                
                showNotification('Profil bilgileriniz güncellendi!');
            } catch (error) {
                console.error('Profil güncellenirken hata:', error);
                showNotification('Profil güncellenirken bir hata oluştu.');
            }
        });
    }

    // Back to top
    DOM.backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // Contact form
    DOM.contactForm.addEventListener('submit', handleContactForm);

    // Auth tabs
    DOM.loginTab.addEventListener('click', () => {
        DOM.loginTab.classList.add('active');
        DOM.registerTab.classList.remove('active');
        DOM.loginForm.style.display = 'block';
        DOM.registerForm.style.display = 'none';
    });

    DOM.registerTab.addEventListener('click', () => {
        DOM.registerTab.classList.add('active');
        DOM.loginTab.classList.remove('active');
        DOM.registerForm.style.display = 'block';
        DOM.loginForm.style.display = 'none';
    });

    // Auth forms
    DOM.loginForm.addEventListener('submit', handleLogin);
    DOM.registerForm.addEventListener('submit', handleRegister);

    // Footer links
    DOM.faqLink.addEventListener('click', (e) => {
        e.preventDefault();
        DOM.faqModal.classList.add('active');
    });

    DOM.deliveryLink.addEventListener('click', (e) => {
        e.preventDefault();
        DOM.deliveryModal.classList.add('active');
    });

    DOM.privacyLink.addEventListener('click', (e) => {
        e.preventDefault();
        DOM.privacyModal.classList.add('active');
    });

    // Modal close buttons
    DOM.closeFaqModal.addEventListener('click', () => {
        DOM.faqModal.classList.remove('active');
    });

    DOM.closeDeliveryModal.addEventListener('click', () => {
        DOM.deliveryModal.classList.remove('active');
    });

    DOM.closePrivacyModal.addEventListener('click', () => {
        DOM.privacyModal.classList.remove('active');
    });

    // Close modals when clicking outside
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });

    // Carousel buttons
    DOM.carouselPrev.addEventListener('click', () => {
        DOM.carouselTrack.scrollBy({ left: -350, behavior: 'smooth' });
    });

    DOM.carouselNext.addEventListener('click', () => {
        DOM.carouselTrack.scrollBy({ left: 350, behavior: 'smooth' });
    });

    // Checkout button
    DOM.checkoutBtn.addEventListener('click', handleCheckout);
}

function toggleMobileMenu() {
    const isActive = DOM.navMenu.classList.toggle('active');
    DOM.mobileToggle.innerHTML = isActive ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
}

function attachProductEventListeners() {
    // Favorite buttons
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = parseInt(btn.dataset.id);
            toggleFavorite(productId, btn);
        });
    });

    // Add to cart buttons
    document.querySelectorAll('.cart-add-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = parseInt(btn.dataset.id);
            addToCart(productId, btn);
        });
    });
}

function attachCartEventListeners() {
    // Quantity buttons
    document.querySelectorAll('.decrease-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(btn.dataset.id);
            updateCartQuantity(productId, -1);
        });
    });

    document.querySelectorAll('.increase-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(btn.dataset.id);
            updateCartQuantity(productId, 1);
        });
    });

    // Remove buttons
    document.querySelectorAll('.remove-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(btn.dataset.id);
            removeFromCart(productId);
        });
    });
}

// ===== CORE FUNCTIONALITY =====
function performSearch() {
    const query = DOM.searchInput.value.trim().toLowerCase();
    if (!query) return;
    
    const filteredProducts = productsData.filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.region.toLowerCase().includes(query)
    );
    
    renderFilteredProducts(filteredProducts);
    scrollToSection('products');
}

function filterProductsByRegion(regionId) {
    const filteredProducts = productsData.filter(product => 
        product.region === regionId
    );
    
    renderFilteredProducts(filteredProducts);
}

function renderFilteredProducts(products) {
    DOM.productsGrid.innerHTML = '';
    
    if (products.length === 0) {
        DOM.productsGrid.innerHTML = `
            <div style="column-span: all; text-align: center; padding: 50px; background: white; border-radius: var(--border-radius-md); box-shadow: var(--shadow-sm);">
                <h3 style="margin-bottom: 15px; color: var(--dark);">Ürün bulunamadı</h3>
                <p style="color: var(--medium-gray);">Farklı bir anahtar kelime deneyin veya tüm ürünlere göz atın.</p>
                <button class="btn btn-primary" onclick="renderAllProducts()" style="margin-top: 20px;">
                    <i class="fas fa-store"></i> Tüm Ürünleri Göster
                </button>
            </div>
        `;
        return;
    }
    
    products.forEach(product => {
        const masonryItem = createProductCard(product, 'masonry');
        DOM.productsGrid.appendChild(masonryItem);
    });
    
    attachProductEventListeners();
}

function toggleFavorite(productId, button) {
    const product = productsData.find(p => p.id === productId);
    if (!product) return;
    
    product.isFavorite = !product.isFavorite;
    
    if (product.isFavorite) {
        if (!favorites.some(fav => fav.id === productId)) {
            favorites.push({ id: productId });
        }
        button.classList.add('active');
    } else {
        favorites = favorites.filter(fav => fav.id !== productId);
        button.classList.remove('active');
    }
    
    updateBadges();
    saveToStorage();
    
    // If on favorites page, update it
    if (!DOM.favoritesPage.classList.contains('page-hidden')) {
        renderFavorites();
    }
    
    showNotification(product.isFavorite ? 'Favorilere eklendi!' : 'Favorilerden kaldırıldı!');
}

function addToCart(productId, button) {
    const product = productsData.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id: productId, quantity: 1 });
    }
    
    // Visual feedback
    const originalHTML = button.innerHTML;
    button.innerHTML = '<i class="fas fa-check"></i>';
    button.style.background = 'var(--secondary)';
    
    setTimeout(() => {
        button.innerHTML = originalHTML;
        button.style.background = '';
    }, 1000);
    
    updateBadges();
    saveToStorage();
    showNotification(`${product.name} sepete eklendi!`);
    
    // If on cart page, update it
    if (!DOM.cartPage.classList.contains('page-hidden')) {
        renderCart();
    }
}

function updateCartQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            cart = cart.filter(item => item.id !== productId);
        }
        
        updateBadges();
        saveToStorage();
        renderCart();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateBadges();
    saveToStorage();
    renderCart();
    showNotification('Ürün sepetten kaldırıldı!');
}

// ===== AUTH FUNCTIONS =====
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showNotification('Lütfen tüm alanları doldurun.');
        return;
    }
    
    try {
        const res = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        currentUser = res.user;
        saveToStorage();
        showNotification('Başarıyla giriş yapıldı!');
        showMainPage();
        DOM.loginForm.reset();
        updateUserButton();
        
    } catch (error) {
        console.error('Giriş hatası:', error);
        showNotification(error.message || 'Giriş yapılırken bir hata oluştu.');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value.trim().toLowerCase();
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    if (!name || !email || !phone || !password || !confirmPassword) {
        showNotification('Lütfen tüm alanları doldurun.');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('Şifreler eşleşmiyor.');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Şifre en az 6 karakter olmalıdır.');
        return;
    }
    
    try {
        const res = await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, phone, password })
        });

        currentUser = res.user;
        saveToStorage();
        showNotification('Başarıyla kayıt oldunuz!');
        showMainPage();
        DOM.registerForm.reset();
        updateUserButton();
        
    } catch (error) {
        console.error('Kayıt hatası:', error);
        showNotification(error.message || 'Kayıt olurken bir hata oluştu.');
    }
}

function socialLogin(provider) {
    const providerName = provider.charAt(0).toUpperCase() + provider.slice(1);
    
    apiRequest('/auth/social', {
        method: 'POST',
        body: JSON.stringify({ provider })
    }).then(res => {
        currentUser = res.user;
        saveToStorage();
        updateUserButton();
        showNotification(`${providerName} ile giriş yapıldı!`);
        showMainPage();
    }).catch(err => {
        console.error('Sosyal giriş hatası:', err);
        showNotification(`${providerName} ile giriş yapılamadı.`, 'error');
    });
}

function socialRegister(provider) {
    // Sosyal kayıt, sosyal giriş ile aynı yolu izliyor
    socialLogin(provider);
}

function switchToLogin() {
    DOM.loginTab.click();
}

function switchToRegister() {
    DOM.registerTab.click();
}

function showForgotPassword() {
    showNotification('Şifre sıfırlama bağlantısı e-posta adresinize gönderilecek. (Demo)');
}

function showTerms() {
    showNotification('Kullanım koşulları sayfası gösteriliyor. (Demo)');
}

function showPrivacy() {
    DOM.privacyModal.classList.add('active');
}

// ===== CAROUSEL FUNCTIONALITY =====
function initCarousel() {
    let isDown = false;
    let startX;
    let scrollLeft;
    
    DOM.carouselTrack.addEventListener('mousedown', (e) => {
        isDown = true;
        DOM.carouselTrack.classList.add('active');
        startX = e.pageX - DOM.carouselTrack.offsetLeft;
        scrollLeft = DOM.carouselTrack.scrollLeft;
    });
    
    DOM.carouselTrack.addEventListener('mouseleave', () => {
        isDown = false;
        DOM.carouselTrack.classList.remove('active');
    });
    
    DOM.carouselTrack.addEventListener('mouseup', () => {
        isDown = false;
        DOM.carouselTrack.classList.remove('active');
    });
    
    DOM.carouselTrack.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - DOM.carouselTrack.offsetLeft;
        const walk = (x - startX) * 2;
        DOM.carouselTrack.scrollLeft = scrollLeft - walk;
    });
}

// ===== COUNTDOWN TIMER =====
function initCountdown() {
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    
    // Set countdown to 3 days from now
    const countdownDate = new Date();
    countdownDate.setDate(countdownDate.getDate() + 3);
    
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = countdownDate - now;
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        daysEl.textContent = days.toString().padStart(2, '0');
        hoursEl.textContent = hours.toString().padStart(2, '0');
        minutesEl.textContent = minutes.toString().padStart(2, '0');
        secondsEl.textContent = seconds.toString().padStart(2, '0');
        
        if (distance < 0) {
            clearInterval(countdownInterval);
            daysEl.textContent = '00';
            hoursEl.textContent = '00';
            minutesEl.textContent = '00';
            secondsEl.textContent = '00';
        }
    }
    
    updateCountdown();
    const countdownInterval = setInterval(updateCountdown, 1000);
}

// ===== SCROLL EFFECTS =====
function initScrollEffects() {
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Back to top button
        if (window.scrollY > 500) {
            DOM.backToTop.classList.add('visible');
        } else {
            DOM.backToTop.classList.remove('visible');
        }
    });
}

// ===== FORM HANDLERS =====
function handleContactForm(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const subject = document.getElementById('subject').value;
    const message = document.getElementById('message').value;
    
    // In a real app, this would send to a backend
    console.log('Contact form submitted:', { name, email, subject, message });
    
    showNotification('Mesajınız başarıyla gönderildi! En kısa sürede size dönüş yapacağız.');
    DOM.contactForm.reset();
}

function subscribeNewsletter() {
    const email = DOM.newsletterEmail.value;
    
    if (!email || !email.includes('@')) {
        showNotification('Lütfen geçerli bir e-posta adresi girin.');
        return;
    }
    
    showNotification('Bültenimize başarıyla abone oldunuz! Teşekkür ederiz.');
    DOM.newsletterEmail.value = '';
}

async function handleCheckout() {
    if (cart.length === 0) {
        showNotification('Sepetiniz boş.');
        return;
    }
    
    if (!currentUser || !currentUser.id) {
        showNotification('Ödeme yapabilmek için giriş yapmalısınız.');
        showAuthPage();
        return;
    }
    
    try {
        // Calculate totals
        let subtotal = 0;
        const items = [];
        
        for (const item of cart) {
            const product = productsData.find(p => p.id === item.id);
            if (product) {
                const itemTotal = product.price * item.quantity;
                subtotal += itemTotal;
                items.push({
                    productId: product.id,
                    quantity: item.quantity,
                    price: product.price
                });
            }
        }
        
        const shipping = subtotal >= 200 ? 0 : 19.99;
        const total = subtotal + shipping;
        
        const res = await apiRequest('/orders', {
            method: 'POST',
            body: JSON.stringify({
                userId: currentUser.id,
                items,
                subtotal,
                shipping,
                total
            })
        });
        
        cart = [];
        saveToStorage();
        updateBadges();
        
        showNotification(`Siparişiniz başarıyla oluşturuldu! Sipariş No: #${res.order.id}`);
        showUserDashboard('orders');
        
    } catch (error) {
        console.error('Sipariş oluşturulurken hata:', error);
        showNotification(error.message || 'Sipariş oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.');
    }
}

// ===== NOTIFICATION SYSTEM =====
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        bottom: 100px;
        right: 30px;
        background: var(--secondary);
        color: white;
        padding: 15px 25px;
        border-radius: var(--border-radius-md);
        box-shadow: var(--shadow-lg);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 1000;
        animation: fadeInUp 0.3s ease-out;
        font-weight: 500;
        max-width: 400px;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'fadeInUp 0.3s ease-out reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// ===== STORAGE FUNCTIONS =====
function loadFromStorage() {
    const savedCart = localStorage.getItem('yoreselCart');
    const savedFavorites = localStorage.getItem('yoreselFavorites');
    const savedUser = localStorage.getItem('yoreselUser');
    
    if (savedCart) cart = JSON.parse(savedCart);
    if (savedFavorites) favorites = JSON.parse(savedFavorites);
    if (savedUser) currentUser = JSON.parse(savedUser);
}

function saveToStorage() {
    localStorage.setItem('yoreselCart', JSON.stringify(cart));
    localStorage.setItem('yoreselFavorites', JSON.stringify(favorites));
    if (currentUser) {
        localStorage.setItem('yoreselUser', JSON.stringify(currentUser));
    }
}

function updateBadges() {
    const totalCartItems = cart.reduce((total, item) => total + item.quantity, 0);
    DOM.cartBadge.textContent = totalCartItems;
    DOM.favoritesBadge.textContent = favorites.length;
    
    // Hide badge if zero
    DOM.cartBadge.style.display = totalCartItems > 0 ? 'flex' : 'none';
    DOM.favoritesBadge.style.display = favorites.length > 0 ? 'flex' : 'none';
}

// ===== GLOBAL FUNCTIONS =====
window.showMainPage = showMainPage;
window.renderAllProducts = renderAllProducts;
window.filterProductsByRegion = filterProductsByRegion;
window.scrollToSection = scrollToSection;
window.socialLogin = socialLogin;
window.socialRegister = socialRegister;
window.switchToLogin = switchToLogin;
window.switchToRegister = switchToRegister;
window.showForgotPassword = showForgotPassword;
window.showTerms = showTerms;
window.showPrivacy = showPrivacy;
window.subscribeNewsletter = subscribeNewsletter;
window.showUserDashboard = showUserDashboard;
window.logoutUser = logoutUser;
/* ============================================================
   LOGIN & REGISTER (IndexedDB Version)
   ============================================================ */

// LOGIN
document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    // Kullanıcı var mı kontrol et
    const user = await getUserByEmail(email);

    if (!user) {
        alert("Bu e-posta ile kayıtlı bir kullanıcı bulunamadı.");
        return;
    }

    if (user.password !== password) {
        alert("Şifre yanlış!");
        return;
    }

    // LocalStorage'a giriş bilgisi kaydet
    localStorage.setItem("loggedUser", JSON.stringify(user));

    alert("Giriş başarılı!");
    window.location.href = "index.html";
});

// REGISTER
document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const phone = document.getElementById("registerPhone").value.trim();
    const password = document.getElementById("registerPassword").value.trim();
    const confirmPassword = document.getElementById("registerConfirmPassword").value.trim();

    if (password !== confirmPassword) {
        alert("Şifreler eşleşmiyor!");
        return;
    }

    // Email zaten var mı kontrol
    const existing = await getUserByEmail(email);
    if (existing) {
        alert("Bu e-posta zaten kayıtlı!");
        return;
    }

    const newUser = {
        name,
        email,
        phone,
        password
    };

    await createUser(newUser);

    alert("Kayıt başarılı! Giriş yapabilirsiniz.");

    // Login formunu aç
    document.getElementById("registerForm").style.display = "none";
    document.getElementById("loginForm").style.display = "block";
});
// ============================
// 🔥 GOOGLE İLE GİRİŞ / KAYIT
// ============================

// Provider oluştur
const googleProvider = new firebase.auth.GoogleAuthProvider();

// Giriş fonksiyonu
function socialLogin() {
    firebase.auth().signInWithPopup(googleProvider)
        .then((result) => {
            const user = result.user;

            alert("Google ile giriş başarılı!");

            // Kullanıcı bilgilerini kaydet
            saveUserData(user);

            // Profil sayfasını güncelle
            loadUserData(user);

            // Ana sayfaya dön
            showMainPage();
        })
        .catch((error) => {
            console.error("Google giriş hatası:", error);
            alert("Google ile giriş yapılamadı.");
        });
}

// ===================================
// 🔥 Giriş yapınca kullanıcıyı kaydet
// ===================================
function saveUserData(user) {
    const userData = {
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        photo: user.photoURL
    };

    localStorage.setItem("userData", JSON.stringify(userData));
}

// ===================================
// 🔥 Sayfada kullanıcı bilgilerini göster
// ===================================
function loadUserData(user) {
    const profileBtn = document.getElementById("userBtn");
    const userNameDOM = document.getElementById("userName");
    const userEmailDOM = document.getElementById("userEmail");
    const userPhotoDOM = document.getElementById("userPhoto");

    if (!user) return;

    if (userNameDOM) userNameDOM.textContent = user.displayName || "Kullanıcı";
    if (userEmailDOM) userEmailDOM.textContent = user.email || "";
    if (userPhotoDOM) userPhotoDOM.src = user.photoURL || "default-profile.png";
}
