// ===== INDEXEDDB VERİTABANI YÖNETİMİ =====
// Bu dosya tüm veritabanı işlemlerini yönetir

const DB_NAME = 'YoreselDB';
const DB_VERSION = 1;

// Veritabanı store'ları
const STORES = {
    USERS: 'users',
    PRODUCTS: 'products',
    ORDERS: 'orders',
    CATEGORIES: 'categories',
    ADMINS: 'admins'
};

let db = null;

// ===== VERİTABANI BAŞLATMA =====
function initDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            console.error('Veritabanı açılamadı:', request.error);
            reject(request.error);
        };

        request.onsuccess = () => {
            db = request.result;
            console.log('Veritabanı başarıyla açıldı');
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const database = event.target.result;

            // Kullanıcılar Store
            if (!database.objectStoreNames.contains(STORES.USERS)) {
                const usersStore = database.createObjectStore(STORES.USERS, { keyPath: 'id', autoIncrement: true });
                usersStore.createIndex('email', 'email', { unique: true });
                usersStore.createIndex('phone', 'phone', { unique: false });
            }

            // Ürünler Store
            if (!database.objectStoreNames.contains(STORES.PRODUCTS)) {
                const productsStore = database.createObjectStore(STORES.PRODUCTS, { keyPath: 'id', autoIncrement: true });
                productsStore.createIndex('name', 'name', { unique: false });
                productsStore.createIndex('region', 'region', { unique: false });
                productsStore.createIndex('isBestSeller', 'isBestSeller', { unique: false });
            }

            // Siparişler Store
            if (!database.objectStoreNames.contains(STORES.ORDERS)) {
                const ordersStore = database.createObjectStore(STORES.ORDERS, { keyPath: 'id', autoIncrement: true });
                ordersStore.createIndex('userId', 'userId', { unique: false });
                ordersStore.createIndex('orderDate', 'orderDate', { unique: false });
                ordersStore.createIndex('status', 'status', { unique: false });
            }

            // Kategoriler Store
            if (!database.objectStoreNames.contains(STORES.CATEGORIES)) {
                const categoriesStore = database.createObjectStore(STORES.CATEGORIES, { keyPath: 'id', autoIncrement: true });
                categoriesStore.createIndex('name', 'name', { unique: true });
            }

            // Adminler Store
            if (!database.objectStoreNames.contains(STORES.ADMINS)) {
                const adminsStore = database.createObjectStore(STORES.ADMINS, { keyPath: 'id', autoIncrement: true });
                adminsStore.createIndex('email', 'email', { unique: true });
                adminsStore.createIndex('username', 'username', { unique: true });
            }

            console.log('Veritabanı yapısı oluşturuldu');
        };
    });
}

// ===== KULLANICI İŞLEMLERİ =====
async function createUser(userData) {
    if (!db) await initDatabase();
    
    // Normalize email
    const normalizedEmail = (userData.email || '').trim().toLowerCase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.USERS], 'readwrite');
        const store = transaction.objectStore(STORES.USERS);
        
        const user = {
            name: userData.name,
            email: normalizedEmail,
            phone: userData.phone,
            password: userData.password, // Gerçek uygulamada hash'lenmeli
            createdAt: new Date().toISOString(),
            isActive: true,
            role: 'user'
        };
        
        const request = store.add(user);
        
        request.onsuccess = () => {
            resolve({ ...user, id: request.result });
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getUserByEmail(email) {
    if (!db) await initDatabase();
    
    const normalizedEmail = (email || '').trim().toLowerCase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.USERS], 'readonly');
        const store = transaction.objectStore(STORES.USERS);
        const index = store.index('email');
        const request = index.get(normalizedEmail);
        
        request.onsuccess = () => {
            resolve(request.result || null);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getUserById(id) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.USERS], 'readonly');
        const store = transaction.objectStore(STORES.USERS);
        const request = store.get(id);
        
        request.onsuccess = () => {
            resolve(request.result || null);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getAllUsers() {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.USERS], 'readonly');
        const store = transaction.objectStore(STORES.USERS);
        const request = store.getAll();
        
        request.onsuccess = () => {
            resolve(request.result || []);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function updateUser(id, userData) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.USERS], 'readwrite');
        const store = transaction.objectStore(STORES.USERS);
        const getRequest = store.get(id);
        
        getRequest.onsuccess = () => {
            const user = getRequest.result;
            if (!user) {
                reject(new Error('Kullanıcı bulunamadı'));
                return;
            }
            
            const updatedUser = { ...user, ...userData, updatedAt: new Date().toISOString() };
            const updateRequest = store.put(updatedUser);
            
            updateRequest.onsuccess = () => {
                resolve(updatedUser);
            };
            
            updateRequest.onerror = () => {
                reject(updateRequest.error);
            };
        };
        
        getRequest.onerror = () => {
            reject(getRequest.error);
        };
    });
}

async function deleteUser(id) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.USERS], 'readwrite');
        const store = transaction.objectStore(STORES.USERS);
        const request = store.delete(id);
        
        request.onsuccess = () => {
            resolve(true);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

// ===== ÜRÜN İŞLEMLERİ =====
async function createProduct(productData) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.PRODUCTS], 'readwrite');
        const store = transaction.objectStore(STORES.PRODUCTS);
        
        const product = {
            name: productData.name,
            region: productData.region,
            price: productData.price,
            image: productData.image,
            description: productData.description,
            isFavorite: productData.isFavorite || false,
            isBestSeller: productData.isBestSeller || false,
            badge: productData.badge || null,
            stock: productData.stock || 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        const request = store.add(product);
        
        request.onsuccess = () => {
            resolve({ ...product, id: request.result });
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getAllProducts() {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.PRODUCTS], 'readonly');
        const store = transaction.objectStore(STORES.PRODUCTS);
        const request = store.getAll();
        
        request.onsuccess = () => {
            resolve(request.result || []);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getProductById(id) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.PRODUCTS], 'readonly');
        const store = transaction.objectStore(STORES.PRODUCTS);
        const request = store.get(id);
        
        request.onsuccess = () => {
            resolve(request.result || null);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function updateProduct(id, productData) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.PRODUCTS], 'readwrite');
        const store = transaction.objectStore(STORES.PRODUCTS);
        const getRequest = store.get(id);
        
        getRequest.onsuccess = () => {
            const product = getRequest.result;
            if (!product) {
                reject(new Error('Ürün bulunamadı'));
                return;
            }
            
            const updatedProduct = { ...product, ...productData, updatedAt: new Date().toISOString() };
            const updateRequest = store.put(updatedProduct);
            
            updateRequest.onsuccess = () => {
                resolve(updatedProduct);
            };
            
            updateRequest.onerror = () => {
                reject(updateRequest.error);
            };
        };
        
        getRequest.onerror = () => {
            reject(getRequest.error);
        };
    });
}

async function deleteProduct(id) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.PRODUCTS], 'readwrite');
        const store = transaction.objectStore(STORES.PRODUCTS);
        const request = store.delete(id);
        
        request.onsuccess = () => {
            resolve(true);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

// ===== SİPARİŞ İŞLEMLERİ =====
async function createOrder(orderData) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.ORDERS], 'readwrite');
        const store = transaction.objectStore(STORES.ORDERS);
        
        const order = {
            userId: orderData.userId,
            items: orderData.items, // [{productId, quantity, price}]
            subtotal: orderData.subtotal,
            shipping: orderData.shipping,
            total: orderData.total,
            shippingAddress: orderData.shippingAddress,
            billingAddress: orderData.billingAddress,
            paymentMethod: orderData.paymentMethod,
            status: 'pending', // pending, processing, shipped, delivered, cancelled
            orderDate: new Date().toISOString(),
            trackingNumber: null
        };
        
        const request = store.add(order);
        
        request.onsuccess = () => {
            resolve({ ...order, id: request.result });
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getAllOrders() {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.ORDERS], 'readonly');
        const store = transaction.objectStore(STORES.ORDERS);
        const index = store.index('orderDate');
        const request = index.getAll();
        
        request.onsuccess = () => {
            const orders = request.result || [];
            // Tarihe göre sırala (en yeni önce)
            orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
            resolve(orders);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getOrdersByUserId(userId) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.ORDERS], 'readonly');
        const store = transaction.objectStore(STORES.ORDERS);
        const index = store.index('userId');
        const request = index.getAll(userId);
        
        request.onsuccess = () => {
            const orders = request.result || [];
            orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
            resolve(orders);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getOrderById(id) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.ORDERS], 'readonly');
        const store = transaction.objectStore(STORES.ORDERS);
        const request = store.get(id);
        
        request.onsuccess = () => {
            resolve(request.result || null);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function updateOrderStatus(id, status, trackingNumber = null) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.ORDERS], 'readwrite');
        const store = transaction.objectStore(STORES.ORDERS);
        const getRequest = store.get(id);
        
        getRequest.onsuccess = () => {
            const order = getRequest.result;
            if (!order) {
                reject(new Error('Sipariş bulunamadı'));
                return;
            }
            
            const updatedOrder = { 
                ...order, 
                status: status,
                trackingNumber: trackingNumber || order.trackingNumber,
                updatedAt: new Date().toISOString()
            };
            const updateRequest = store.put(updatedOrder);
            
            updateRequest.onsuccess = () => {
                resolve(updatedOrder);
            };
            
            updateRequest.onerror = () => {
                reject(updateRequest.error);
            };
        };
        
        getRequest.onerror = () => {
            reject(getRequest.error);
        };
    });
}

// ===== ADMIN İŞLEMLERİ =====
async function createAdmin(adminData) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.ADMINS], 'readwrite');
        const store = transaction.objectStore(STORES.ADMINS);
        
        const admin = {
            username: adminData.username,
            email: (adminData.email || '').trim().toLowerCase(),
            password: adminData.password, // Gerçek uygulamada hash'lenmeli
            name: adminData.name,
            role: 'admin',
            createdAt: new Date().toISOString(),
            isActive: true
        };
        
        const request = store.add(admin);
        
        request.onsuccess = () => {
            resolve({ ...admin, id: request.result });
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getAdminByEmail(email) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.ADMINS], 'readonly');
        const store = transaction.objectStore(STORES.ADMINS);
        const index = store.index('email');
        const request = index.get(email);
        
        request.onsuccess = () => {
            resolve(request.result || null);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getAdminByUsername(username) {
    if (!db) await initDatabase();
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.ADMINS], 'readonly');
        const store = transaction.objectStore(STORES.ADMINS);
        const index = store.index('username');
        const request = index.get(username);
        
        request.onsuccess = () => {
            resolve(request.result || null);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

// ===== İLK VERİ YÜKLEME =====
async function seedInitialData() {
    if (!db) await initDatabase();
    
    // Mevcut ürünleri kontrol et
    const existingProducts = await getAllProducts();
    if (existingProducts.length > 0) {
        console.log('Veritabanında zaten ürünler var, seed işlemi atlanıyor');
        return;
    }
    
    // Varsayılan ürünleri ekle
    const defaultProducts = [
        {
            name: "Antep Fıstıklı Baklava",
            region: "güneydoğu",
            price: 189.90,
            image: "resimler/baklava.jpg",
            description: "Gerçek Gaziantep fıstığı ile yapılmış, incecik yufkalardan özenle hazırlanmış baklava.",
            isFavorite: false,
            isBestSeller: true,
            badge: "Çok Satan",
            stock: 50
        },
        {
            name: "Trabzon Hamsisi",
            region: "karadeniz",
            price: 45.50,
            image: "resimler/hamsi.jpg",
            description: "Karadeniz'in meşhur hamsisi, özel baharatlarla marine edilmiş.",
            isFavorite: false,
            isBestSeller: true,
            badge: "Yeni",
            stock: 30
        },
        {
            name: "İzmir Çiğdem Tatlısı",
            region: "ege",
            price: 32.90,
            image: "resimler/cigdem.jpg",
            description: "İzmir'in meşhur çiğdem çiçeği ile tatlandırılmış geleneksel tatlı.",
            isFavorite: false,
            isBestSeller: true,
            badge: "Özel",
            stock: 40
        },
        {
            name: "Kayseri Pastırması",
            region: "iç anadolu",
            price: 165.00,
            image: "resimler/pastirma.jpg",
            description: "Kayseri'nin meşhur pastırması, özel baharatlarla ve geleneksel yöntemlerle hazırlanmış.",
            isFavorite: false,
            isBestSeller: false,
            badge: "Geleneksel",
            stock: 25
        },
        {
            name: "Adana Biber Salçası",
            region: "akdeniz",
            price: 28.50,
            image: "resimler/salca.jpg",
            description: "Adana'nın acı biberlerinden özenle hazırlanmış, doğal salça.",
            isFavorite: false,
            isBestSeller: true,
            badge: "Doğal",
            stock: 60
        }
    ];
    
    for (const product of defaultProducts) {
        try {
            await createProduct(product);
        } catch (error) {
            console.error('Ürün eklenirken hata:', error);
        }
    }
    
    // Varsayılan admin oluştur
    const existingAdmin = await getAdminByEmail('admin@yoresel.com');
    if (!existingAdmin) {
        try {
            await createAdmin({
                username: 'admin',
                email: 'admin@yoresel.com',
                password: 'admin123', // Güvenlik için değiştirilmeli
                name: 'Yönetici'
            });
            console.log('Varsayılan admin oluşturuldu: admin@yoresel.com / admin123');
        } catch (error) {
            console.error('Admin oluşturulurken hata:', error);
        }
    }
    
    console.log('İlk veriler yüklendi');
}

// Sayfa yüklendiğinde veritabanını başlat
if (typeof window !== 'undefined') {
    initDatabase().then(() => {
        seedInitialData();
    }).catch(error => {
        console.error('Veritabanı başlatılamadı:', error);
    });
}

