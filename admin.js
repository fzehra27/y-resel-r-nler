// ===== ADMIN PANEL JAVASCRIPT =====

let currentAdmin = null;
let currentPage = 'dashboard';

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    checkAdminLogin();
    initAdminEventListeners();
});

// ===== ADMIN LOGIN =====
function checkAdminLogin() {
    const savedAdmin = localStorage.getItem('yoreselAdmin');
    if (savedAdmin) {
        currentAdmin = JSON.parse(savedAdmin);
        showDashboard();
    } else {
        showLogin();
    }
}

function showLogin() {
    document.getElementById('adminLogin').style.display = 'flex';
    document.getElementById('adminDashboard').style.display = 'none';
}

function showDashboard() {
    document.getElementById('adminLogin').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'flex';
    loadDashboard();
}

async function handleAdminLogin(e) {
    e.preventDefault();
    
    const emailOrUsername = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;
    
    if (!emailOrUsername || !password) {
        showNotification('Lütfen tüm alanları doldurun.', 'error');
        return;
    }
    
    try {
        // Email veya username ile kontrol et
        let admin = await getAdminByEmail(emailOrUsername);
        if (!admin) {
            admin = await getAdminByUsername(emailOrUsername);
        }
        
        if (!admin) {
            showNotification('Kullanıcı adı veya şifre hatalı.', 'error');
            return;
        }
        
        // Şifre kontrolü (gerçek uygulamada hash karşılaştırması yapılmalı)
        if (admin.password !== password) {
            showNotification('Kullanıcı adı veya şifre hatalı.', 'error');
            return;
        }
        
        if (!admin.isActive) {
            showNotification('Hesabınız aktif değil.', 'error');
            return;
        }
        
        // Admin bilgilerini kaydet
        currentAdmin = {
            id: admin.id,
            name: admin.name,
            email: admin.email,
            username: admin.username
        };
        
        localStorage.setItem('yoreselAdmin', JSON.stringify(currentAdmin));
        document.getElementById('adminName').textContent = currentAdmin.name;
        
        showNotification('Başarıyla giriş yapıldı!', 'success');
        showDashboard();
        document.getElementById('adminLoginForm').reset();
        
    } catch (error) {
        console.error('Giriş hatası:', error);
        showNotification('Bir hata oluştu. Lütfen tekrar deneyin.', 'error');
    }
}

function handleAdminLogout() {
    if (confirm('Çıkış yapmak istediğinize emin misiniz?')) {
        localStorage.removeItem('yoreselAdmin');
        currentAdmin = null;
        showLogin();
        showNotification('Başarıyla çıkış yapıldı.', 'success');
    }
}

// ===== PAGE NAVIGATION =====
function showPage(page) {
    currentPage = page;
    
    // Hide all pages
    document.querySelectorAll('.admin-page').forEach(p => {
        p.classList.remove('active');
    });
    
    // Show selected page
    document.getElementById(`page${page.charAt(0).toUpperCase() + page.slice(1)}`).classList.add('active');
    
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });
    
    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        products: 'Ürün Yönetimi',
        orders: 'Sipariş Yönetimi',
        users: 'Kullanıcı Yönetimi',
        settings: 'Ayarlar'
    };
    document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';
    
    // Load page data
    switch(page) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'products':
            loadProducts();
            break;
        case 'orders':
            loadOrders();
            break;
        case 'users':
            loadUsers();
            break;
    }
}

// ===== DASHBOARD =====
async function loadDashboard() {
    try {
        const [users, products, orders] = await Promise.all([
            getAllUsers(),
            getAllProducts(),
            getAllOrders()
        ]);
        
        // Update stats
        document.getElementById('statUsers').textContent = users.length;
        document.getElementById('statProducts').textContent = products.length;
        document.getElementById('statOrders').textContent = orders.length;
        
        // Calculate revenue
        const revenue = orders
            .filter(o => o.status === 'delivered')
            .reduce((sum, o) => sum + o.total, 0);
        document.getElementById('statRevenue').textContent = `₺${revenue.toFixed(2)}`;
        
        // Load recent orders
        loadRecentOrders(orders.slice(0, 5));
        
        // Load popular products
        loadPopularProducts(products);
        
    } catch (error) {
        console.error('Dashboard yüklenirken hata:', error);
        showNotification('Dashboard verileri yüklenirken hata oluştu.', 'error');
    }
}

function loadRecentOrders(orders) {
    const container = document.getElementById('recentOrders');
    
    if (orders.length === 0) {
        container.innerHTML = '<p class="empty-message">Henüz sipariş yok</p>';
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
            <div class="order-item">
                <div class="order-item-info">
                    <h4>Sipariş #${order.id}</h4>
                    <p>${new Date(order.orderDate).toLocaleDateString('tr-TR')} - <span class="status-badge ${statusClass}">${statusText}</span></p>
                </div>
                <div>
                    <strong>₺${order.total.toFixed(2)}</strong>
                </div>
            </div>
        `;
    }).join('');
}

function loadPopularProducts(products) {
    const container = document.getElementById('popularProducts');
    const bestSellers = products.filter(p => p.isBestSeller).slice(0, 5);
    
    if (bestSellers.length === 0) {
        container.innerHTML = '<p class="empty-message">Popüler ürün yok</p>';
        return;
    }
    
    container.innerHTML = bestSellers.map(product => {
        return `
            <div class="product-item">
                <div class="product-item-info">
                    <h4>${product.name}</h4>
                    <p>${product.region.toUpperCase()}</p>
                </div>
                <div>
                    <strong>₺${product.price.toFixed(2)}</strong>
                </div>
            </div>
        `;
    }).join('');
}

// ===== PRODUCTS =====
async function loadProducts() {
    try {
        const products = await getAllProducts();
        const tbody = document.getElementById('productsTableBody');
        
        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">Henüz ürün yok</td></tr>';
            return;
        }
        
        tbody.innerHTML = products.map(product => {
            return `
                <tr>
                    <td>${product.id}</td>
                    <td><strong>${product.name}</strong></td>
                    <td>${product.region}</td>
                    <td>₺${product.price.toFixed(2)}</td>
                    <td>${product.stock || 0}</td>
                    <td>
                        <span class="status-badge ${product.stock > 0 ? 'status-active' : 'status-inactive'}">
                            ${product.stock > 0 ? 'Stokta' : 'Tükendi'}
                        </span>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="editProduct(${product.id})">
                            <i class="fas fa-edit"></i> Düzenle
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteProductConfirm(${product.id})">
                            <i class="fas fa-trash"></i> Sil
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Ürünler yüklenirken hata:', error);
        showNotification('Ürünler yüklenirken hata oluştu.', 'error');
    }
}

function openProductModal(product = null) {
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    const title = document.getElementById('productModalTitle');
    
    if (product) {
        title.textContent = 'Ürün Düzenle';
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productRegion').value = product.region;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productStock').value = product.stock || 0;
        document.getElementById('productImage').value = product.image || '';
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productIsBestSeller').checked = product.isBestSeller || false;
        document.getElementById('productBadge').value = product.badge || '';
    } else {
        title.textContent = 'Yeni Ürün Ekle';
        form.reset();
        document.getElementById('productId').value = '';
    }
    
    modal.classList.add('active');
}

async function saveProduct(e) {
    e.preventDefault();
    
    const productId = document.getElementById('productId').value;
    const productData = {
        name: document.getElementById('productName').value,
        region: document.getElementById('productRegion').value,
        price: parseFloat(document.getElementById('productPrice').value),
        stock: parseInt(document.getElementById('productStock').value),
        image: document.getElementById('productImage').value,
        description: document.getElementById('productDescription').value,
        isBestSeller: document.getElementById('productIsBestSeller').checked,
        badge: document.getElementById('productBadge').value || null
    };
    
    try {
        if (productId) {
            await updateProduct(parseInt(productId), productData);
            showNotification('Ürün başarıyla güncellendi!', 'success');
        } else {
            await createProduct(productData);
            showNotification('Ürün başarıyla eklendi!', 'success');
        }
        
        closeProductModal();
        loadProducts();
        if (currentPage === 'dashboard') loadDashboard();
        
    } catch (error) {
        console.error('Ürün kaydedilirken hata:', error);
        showNotification('Ürün kaydedilirken hata oluştu.', 'error');
    }
}

async function editProduct(id) {
    try {
        const product = await getProductById(id);
        if (product) {
            openProductModal(product);
        }
    } catch (error) {
        console.error('Ürün yüklenirken hata:', error);
        showNotification('Ürün yüklenirken hata oluştu.', 'error');
    }
}

function deleteProductConfirm(id) {
    if (confirm('Bu ürünü silmek istediğinize emin misiniz?')) {
        deleteProduct(id).then(() => {
            showNotification('Ürün başarıyla silindi!', 'success');
            loadProducts();
            if (currentPage === 'dashboard') loadDashboard();
        }).catch(error => {
            console.error('Ürün silinirken hata:', error);
            showNotification('Ürün silinirken hata oluştu.', 'error');
        });
    }
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
    document.getElementById('productForm').reset();
}

// ===== ORDERS =====
async function loadOrders() {
    try {
        const orders = await getAllOrders();
        const filter = document.getElementById('orderStatusFilter').value;
        const filteredOrders = filter === 'all' ? orders : orders.filter(o => o.status === filter);
        
        const tbody = document.getElementById('ordersTableBody');
        
        if (filteredOrders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">Henüz sipariş yok</td></tr>';
            return;
        }
        
        tbody.innerHTML = await Promise.all(filteredOrders.map(async (order) => {
            const user = await getUserById(order.userId);
            const userName = user ? user.name : 'Bilinmeyen';
            const statusClass = `status-${order.status}`;
            const statusText = {
                pending: 'Beklemede',
                processing: 'İşleniyor',
                shipped: 'Kargoda',
                delivered: 'Teslim Edildi',
                cancelled: 'İptal Edildi'
            }[order.status] || order.status;
            
            return `
                <tr>
                    <td><strong>#${order.id}</strong></td>
                    <td>${userName}</td>
                    <td>${new Date(order.orderDate).toLocaleDateString('tr-TR')}</td>
                    <td>₺${order.total.toFixed(2)}</td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="viewOrder(${order.id})">
                            <i class="fas fa-eye"></i> Detay
                        </button>
                        <select class="form-control" style="display: inline-block; width: auto; margin-left: 10px;" onchange="updateOrderStatusHandler(${order.id}, this.value)">
                            <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Beklemede</option>
                            <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>İşleniyor</option>
                            <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Kargoda</option>
                            <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Teslim Edildi</option>
                            <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>İptal</option>
                        </select>
                    </td>
                </tr>
            `;
        }));
        
    } catch (error) {
        console.error('Siparişler yüklenirken hata:', error);
        showNotification('Siparişler yüklenirken hata oluştu.', 'error');
    }
}

async function viewOrder(id) {
    try {
        const order = await getOrderById(id);
        if (!order) {
            showNotification('Sipariş bulunamadı.', 'error');
            return;
        }
        
        const user = await getUserById(order.userId);
        const modal = document.getElementById('orderModal');
        const body = document.getElementById('orderModalBody');
        
        const statusText = {
            pending: 'Beklemede',
            processing: 'İşleniyor',
            shipped: 'Kargoda',
            delivered: 'Teslim Edildi',
            cancelled: 'İptal Edildi'
        }[order.status] || order.status;
        
        // Load product details for order items
        const itemsHtml = await Promise.all(order.items.map(async (item) => {
            const product = await getProductById(item.productId);
            return `
                <tr>
                    <td>${product ? product.name : 'Ürün bulunamadı'}</td>
                    <td>${item.quantity}</td>
                    <td>₺${item.price.toFixed(2)}</td>
                    <td>₺${(item.quantity * item.price).toFixed(2)}</td>
                </tr>
            `;
        }));
        
        body.innerHTML = `
            <div style="margin-bottom: 20px;">
                <h4>Sipariş Bilgileri</h4>
                <p><strong>Sipariş No:</strong> #${order.id}</p>
                <p><strong>Tarih:</strong> ${new Date(order.orderDate).toLocaleString('tr-TR')}</p>
                <p><strong>Durum:</strong> <span class="status-badge status-${order.status}">${statusText}</span></p>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h4>Müşteri Bilgileri</h4>
                <p><strong>Ad Soyad:</strong> ${user ? user.name : 'Bilinmeyen'}</p>
                <p><strong>E-posta:</strong> ${user ? user.email : 'Bilinmeyen'}</p>
                <p><strong>Telefon:</strong> ${user ? user.phone : 'Bilinmeyen'}</p>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h4>Teslimat Adresi</h4>
                <p>${order.shippingAddress ? order.shippingAddress.replace(/\n/g, '<br>') : 'Belirtilmemiş'}</p>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h4>Sipariş Detayları</h4>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Ürün</th>
                            <th>Adet</th>
                            <th>Birim Fiyat</th>
                            <th>Toplam</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHtml.join('')}
                    </tbody>
                </table>
            </div>
            
            <div style="text-align: right; padding-top: 20px; border-top: 1px solid var(--admin-border);">
                <p><strong>Ara Toplam:</strong> ₺${order.subtotal.toFixed(2)}</p>
                <p><strong>Kargo:</strong> ${order.shipping === 0 ? 'Ücretsiz' : `₺${order.shipping.toFixed(2)}`}</p>
                <p style="font-size: 1.2rem; margin-top: 10px;"><strong>Toplam:</strong> ₺${order.total.toFixed(2)}</p>
            </div>
        `;
        
        modal.classList.add('active');
        
    } catch (error) {
        console.error('Sipariş detayı yüklenirken hata:', error);
        showNotification('Sipariş detayı yüklenirken hata oluştu.', 'error');
    }
}

function closeOrderModal() {
    document.getElementById('orderModal').classList.remove('active');
}

async function updateOrderStatusHandler(id, status) {
    try {
        await updateOrderStatus(id, status);
        showNotification('Sipariş durumu güncellendi!', 'success');
        loadOrders();
        if (currentPage === 'dashboard') loadDashboard();
    } catch (error) {
        console.error('Sipariş durumu güncellenirken hata:', error);
        showNotification('Sipariş durumu güncellenirken hata oluştu.', 'error');
    }
}

// ===== USERS =====
async function loadUsers() {
    try {
        const users = await getAllUsers();
        const search = document.getElementById('userSearch').value.toLowerCase();
        const filteredUsers = search 
            ? users.filter(u => 
                u.name.toLowerCase().includes(search) ||
                u.email.toLowerCase().includes(search) ||
                (u.phone && u.phone.includes(search))
            )
            : users;
        
        const tbody = document.getElementById('usersTableBody');
        
        if (filteredUsers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">Kullanıcı bulunamadı</td></tr>';
            return;
        }
        
        tbody.innerHTML = filteredUsers.map(user => {
            return `
                <tr>
                    <td>${user.id}</td>
                    <td><strong>${user.name}</strong></td>
                    <td>${user.email}</td>
                    <td>${user.phone || '-'}</td>
                    <td>${new Date(user.createdAt).toLocaleDateString('tr-TR')}</td>
                    <td>
                        <span class="status-badge ${user.isActive ? 'status-active' : 'status-inactive'}">
                            ${user.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deleteUserConfirm(${user.id})">
                            <i class="fas fa-trash"></i> Sil
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Kullanıcılar yüklenirken hata:', error);
        showNotification('Kullanıcılar yüklenirken hata oluştu.', 'error');
    }
}

function deleteUserConfirm(id) {
    if (confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) {
        deleteUser(id).then(() => {
            showNotification('Kullanıcı başarıyla silindi!', 'success');
            loadUsers();
            if (currentPage === 'dashboard') loadDashboard();
        }).catch(error => {
            console.error('Kullanıcı silinirken hata:', error);
            showNotification('Kullanıcı silinirken hata oluştu.', 'error');
        });
    }
}

// ===== EVENT LISTENERS =====
function initAdminEventListeners() {
    // Login form
    document.getElementById('adminLoginForm').addEventListener('submit', handleAdminLogin);
    
    // Logout
    document.getElementById('adminLogout').addEventListener('click', handleAdminLogout);
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            showPage(item.dataset.page);
        });
    });
    
    // Product modal
    document.getElementById('addProductBtn').addEventListener('click', () => openProductModal());
    document.getElementById('productForm').addEventListener('submit', saveProduct);
    document.getElementById('closeProductModal').addEventListener('click', closeProductModal);
    document.getElementById('cancelProductBtn').addEventListener('click', closeProductModal);
    
    // Order modal
    document.getElementById('closeOrderModal').addEventListener('click', closeOrderModal);
    
    // Order filter
    document.getElementById('orderStatusFilter').addEventListener('change', loadOrders);
    
    // User search
    document.getElementById('userSearch').addEventListener('input', loadUsers);
    
    // Settings
    document.getElementById('exportDataBtn').addEventListener('click', exportData);
    document.getElementById('clearDataBtn').addEventListener('click', clearDataConfirm);
    
    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });
}

// ===== SETTINGS =====
async function exportData() {
    try {
        const [users, products, orders] = await Promise.all([
            getAllUsers(),
            getAllProducts(),
            getAllOrders()
        ]);
        
        const data = {
            users: users.map(u => ({ ...u, password: undefined })),
            products,
            orders,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `yoresel-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        showNotification('Veriler başarıyla dışa aktarıldı!', 'success');
    } catch (error) {
        console.error('Veri dışa aktarılırken hata:', error);
        showNotification('Veri dışa aktarılırken hata oluştu.', 'error');
    }
}

function clearDataConfirm() {
    if (confirm('TÜM VERİLERİ SİLMEK İSTEDİĞİNİZE EMİN MİSİNİZ?\n\nBu işlem geri alınamaz!')) {
        if (confirm('Son bir kez daha onaylıyor musunuz? Bu işlem tüm kullanıcı, ürün ve sipariş verilerini silecektir.')) {
            clearAllData();
        }
    }
}

async function clearAllData() {
    try {
        // IndexedDB'yi temizle
        const deleteRequest = indexedDB.deleteDatabase('YoreselDB');
        deleteRequest.onsuccess = () => {
            showNotification('Tüm veriler başarıyla silindi. Sayfa yenilenecek...', 'success');
            setTimeout(() => {
                location.reload();
            }, 2000);
        };
        deleteRequest.onerror = () => {
            showNotification('Veriler silinirken hata oluştu.', 'error');
        };
    } catch (error) {
        console.error('Veri temizlenirken hata:', error);
        showNotification('Veri temizlenirken hata oluştu.', 'error');
    }
}

// ===== NOTIFICATION =====
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// ===== GLOBAL FUNCTIONS =====
window.showPage = showPage;
window.editProduct = editProduct;
window.deleteProductConfirm = deleteProductConfirm;
window.viewOrder = viewOrder;
window.closeOrderModal = closeOrderModal;
window.updateOrderStatusHandler = updateOrderStatusHandler;
window.deleteUserConfirm = deleteUserConfirm;

