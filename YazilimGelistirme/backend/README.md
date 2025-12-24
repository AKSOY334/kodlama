# Task Management Web App - Backend

Modern ve güvenli bir görev yönetim uygulaması backend'i.

## 🚀 Teknolojiler

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **better-sqlite3** - SQLite veritabanı
- **bcryptjs** - Parola hashleme
- **jsonwebtoken** - JWT authentication
- **helmet** - Güvenlik başlıkları
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment variables

## 📁 Proje Yapısı

```
Backend/
├── config/
│   └── database.js          # SQLite veritabanı yapılandırması
├── middleware/
│   ├── auth.js              # JWT authentication middleware
│   └── errorHandler.js      # Global error handler
├── routes/
│   ├── auth.js              # Authentication endpoints
│   └── tasks.js             # Task CRUD endpoints
├── utils/
│   └── jwt.js               # JWT yardımcı fonksiyonları
├── .env                     # Environment variables
├── .gitignore              
├── package.json
└── server.js                # Ana server dosyası
```

## 🔧 Kurulum

1. Bağımlılıkları yükleyin:
```bash
npm install
```

2. `.env` dosyasını düzenleyin ve JWT secret'ınızı ayarlayın.

3. Sunucuyu başlatın:
```bash
npm start
```

Geliştirme modu (auto-reload):
```bash
npm run dev
```

## 📡 API Endpoints

### Authentication

#### Kullanıcı Kaydı
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Kullanıcı Girişi
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Yanıt:**
```json
{
  "success": true,
  "message": "Giriş başarılı.",
  "data": {
    "userId": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Tasks (JWT Token Gerekli)

Tüm task endpointleri için Authorization header'ı gereklidir:
```
Authorization: Bearer <your-jwt-token>
```

#### Tüm Görevleri Getir
```http
GET /api/tasks
Authorization: Bearer <token>
```

#### Yeni Görev Oluştur
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Proje Raporunu Hazırla",
  "description": "Q4 için proje raporunu tamamla",
  "category": "İş",
  "status": "pending",
  "dueDate": "2025-11-15",
  "dueTime": "17:00"
}
```

#### Görevi Güncelle
```http
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Güncellenen Başlık",
  "description": "Güncellenen açıklama",
  "category": "Kişisel",
  "status": "completed",
  "dueDate": "2025-11-20",
  "dueTime": "18:00"
}
```

#### Görevi Sil
```http
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

#### İstatistikleri Getir
```http
GET /api/tasks/stats
Authorization: Bearer <token>
```

**Yanıt:**
```json
{
  "success": true,
  "data": {
    "totalTasks": 15,
    "byCategory": {
      "İş": 8,
      "Kişisel": 5,
      "Alışveriş": 2
    },
    "byStatus": {
      "pending": 7,
      "in-progress": 4,
      "completed": 4
    }
  }
}
```

## 🗄️ Veri Modelleri

### Users
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Tasks
```sql
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  dueDate TEXT,
  dueTime TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
)
```

## 🔒 Güvenlik

- ✅ Parolalar bcrypt ile hash'lenir (10 rounds)
- ✅ JWT token tabanlı authentication
- ✅ Helmet.js ile güvenlik başlıkları
- ✅ CORS yapılandırması
- ✅ SQL injection koruması (prepared statements)
- ✅ Global error handling

## 🌐 Environment Variables

`.env` dosyasında aşağıdaki değişkenleri ayarlayın:

```env
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

## 📝 Notlar

- Veritabanı otomatik olarak `database.db` dosyasında oluşturulur
- Token süresi varsayılan olarak 7 gündür
- Tüm task işlemleri kullanıcıya özgüdür (userId ile filtrelenir)
- Global error handler tüm hataları yakalar ve uygun yanıtlar döner

## 👨‍💻 Geliştirici

**SefaSelim**

## 📄 License

MIT
