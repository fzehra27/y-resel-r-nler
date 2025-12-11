import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

let db;

async function initDb() {
    db = await open({
        filename: path.join(__dirname, 'yoresel.db'),
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            phone TEXT,
            password_hash TEXT NOT NULL,
            role TEXT DEFAULT 'user',
            is_active INTEGER DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            region TEXT,
            price REAL NOT NULL,
            image TEXT,
            description TEXT,
            is_best_seller INTEGER DEFAULT 0,
            badge TEXT,
            stock INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            items_json TEXT NOT NULL,
            subtotal REAL NOT NULL,
            shipping REAL NOT NULL,
            total REAL NOT NULL,
            status TEXT DEFAULT 'pending',
            order_date TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        );
    `);

    // Seed default admin
    const admin = await db.get('SELECT * FROM users WHERE email = ?', 'admin@yoresel.com');
    if (!admin) {
        const hash = await bcrypt.hash('admin123', 10);
        await db.run(
            'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?,?,?,?,?)',
            ['Yönetici', 'admin@yoresel.com', '', hash, 'admin']
        );
        console.log('Default admin created: admin@yoresel.com / admin123');
    }

    // Seed products if empty
    const count = await db.get('SELECT COUNT(*) as c FROM products');
    if (count.c === 0) {
        const seedProducts = [
            ["Antep Fıstıklı Baklava","güneydoğu",189.90,"resimler/baklava.jpg","Gerçek Gaziantep fıstığı ile yapılmış, incecik yufkalardan özenle hazırlanmış baklava.",1,"Çok Satan",50],
            ["Trabzon Hamsisi","karadeniz",45.50,"resimler/hamsi.jpg","Karadeniz'in meşhur hamsisi, özel baharatlarla marine edilmiş.",1,"Yeni",30],
            ["İzmir Çiğdem Tatlısı","ege",32.90,"resimler/cigdem.jpg","İzmir'in meşhur çiğdem çiçeği ile tatlandırılmış geleneksel tatlı.",1,"Özel",40],
            ["Kayseri Pastırması","iç anadolu",165.00,"resimler/pastirma.jpg","Kayseri'nin meşhur pastırması, özel baharatlarla ve geleneksel yöntemlerle hazırlanmış.",0,"Geleneksel",25],
            ["Adana Biber Salçası","akdeniz",28.50,"resimler/salca.jpg","Adana'nın acı biberlerinden özenle hazırlanmış, doğal salça.",1,"Doğal",60]
        ];
        const stmt = await db.prepare(`INSERT INTO products 
            (name, region, price, image, description, is_best_seller, badge, stock) 
            VALUES (?,?,?,?,?,?,?,?)`);
        for (const p of seedProducts) {
            await stmt.run(p);
        }
        await stmt.finalize();
        console.log('Seed products inserted');
    }
}

// Auth: Register
app.post('/auth/register', async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Eksik bilgi' });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const exists = await db.get('SELECT id FROM users WHERE email = ?', normalizedEmail);
        if (exists) return res.status(409).json({ message: 'Bu e-posta zaten kayıtlı' });

        const hash = await bcrypt.hash(password, 10);
        const result = await db.run(
            'INSERT INTO users (name, email, phone, password_hash) VALUES (?,?,?,?)',
            [name, normalizedEmail, phone || '', hash]
        );
        const user = { id: result.lastID, name, email: normalizedEmail, phone: phone || '', role: 'user' };
        res.json({ user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
});

// Auth: Login
app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: 'Eksik bilgi' });
        const normalizedEmail = email.trim().toLowerCase();
        const user = await db.get('SELECT * FROM users WHERE email = ?', normalizedEmail);
        if (!user) return res.status(401).json({ message: 'E-posta veya şifre hatalı' });
        const ok = await bcrypt.compare(password, user.password_hash);
        if (!ok) return res.status(401).json({ message: 'E-posta veya şifre hatalı' });
        if (!user.is_active) return res.status(403).json({ message: 'Hesap pasif' });
        const safeUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
        res.json({ user: safeUser });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
});

// Social login (pseudo-OAuth)
app.post('/auth/social', async (req, res) => {
    try {
        const { provider } = req.body;
        if (!provider) return res.status(400).json({ message: 'Sağlayıcı gerekli' });
        const normalizedEmail = `${provider}-user@yoresel.com`;
        let user = await db.get('SELECT * FROM users WHERE email = ?', normalizedEmail);
        if (!user) {
            const hash = await bcrypt.hash(`${provider}-oauth`, 10);
            const result = await db.run(
                'INSERT INTO users (name, email, phone, password_hash) VALUES (?,?,?,?)',
                [`${provider} Kullanıcısı`, normalizedEmail, '', hash]
            );
            user = await db.get('SELECT * FROM users WHERE id = ?', result.lastID);
        }
        const safeUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
        res.json({ user: safeUser });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
});

// Products
app.get('/products', async (_req, res) => {
    try {
        const products = await db.all('SELECT * FROM products');
        res.json({ products });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
});

// Orders
app.post('/orders', async (req, res) => {
    try {
        const { userId, items, subtotal, shipping, total } = req.body;
        if (!userId || !items || !Array.isArray(items)) {
            return res.status(400).json({ message: 'Eksik bilgi' });
        }
        const result = await db.run(
            'INSERT INTO orders (user_id, items_json, subtotal, shipping, total) VALUES (?,?,?,?,?)',
            [userId, JSON.stringify(items), subtotal, shipping, total]
        );
        const order = await db.get('SELECT * FROM orders WHERE id = ?', result.lastID);
        res.json({ order });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
});

app.get('/orders/user/:userId', async (req, res) => {
    try {
        const orders = await db.all(
            'SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC',
            req.params.userId
        );
        res.json({ orders });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
});

initDb().then(() => {
    app.listen(PORT, () => {
        console.log(`Backend çalışıyor: http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('DB init error', err);
    process.exit(1);
});

