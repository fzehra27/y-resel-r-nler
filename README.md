# Yöresel Backend (Express + SQLite)

Kurulum:
1) Bu klasörde çalıştırın:
   ```bash
   npm install
   npm start
   ```
2) Sunucu adresi: `http://localhost:4000`

Özellikler:
- `/auth/register`  POST  {name, email, phone, password}
- `/auth/login`     POST  {email, password}
- `/auth/social`    POST  {provider: 'google' | 'facebook'}
- `/products`       GET
- `/orders`         POST  {userId, items:[{productId, quantity, price}], subtotal, shipping, total}
- `/orders/user/:id` GET

Notlar:
- SQLite dosyası: `yoresel.db` (otomatik oluşur).
- Varsayılan admin: `admin@yoresel.com / admin123`.

