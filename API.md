# Restaurant API — Tuzilishi va Hujjati

Ushbu hujjat `https://api-restaur.up.railway.app/docs/` (OpenAPI schema: `/schema/`) asosida tuzilgan.

## 1. Umumiy ma'lumot

- **Base URL:** `https://api-restaur.up.railway.app`
- **Swagger UI:** `https://api-restaur.up.railway.app/docs/`
- **OpenAPI Schema:** `https://api-restaur.up.railway.app/schema/` (OpenAPI `3.0.3`)
- **API sarlavhasi (schema bo'yicha):** `Books API` (`v1.0.0` — *"Books API hujjati"*)
- **Autentifikatsiya:** JWT Bearer (`Authorization: Bearer <access_token>`)
- **Content-Type:** `application/json`, `application/x-www-form-urlencoded`, `multipart/form-data`
- **Pagination formati:** Barcha ro'yxat (`GET`) endpointlari sahifalangan (`?page=<integer>`):
  ```json
  {
    "count": 0,
    "next": null,
    "previous": null,
    "results": []
  }
  ```

---

## 2. Loyiha tuzilishi (Bo'limlar bo'yicha)

API funksional jihatdan 5 ta asosiy bo'limga bo'lingan:

1. **Auth & Token** — Ro'yxatdan o'tish, OTP tasdiqlash, kirish va JWT tokenlarni yangilash/tekshirish.
2. **Profil (`Me`)** — Joriy foydalanuvchi ma'lumotlarini ko'rish va tahrirlash.
3. **Kategoriyalar (`Category`)** — Taom kategoriyalarini ko'rish.
4. **Kartalar (`Cards`)** — Foydalanuvchi kartalarini qo'shish, ko'rish va balansini to'ldirish.
5. **Buyurtmalar (`Orders`)** — Buyurtma yaratish, ko'rish, to'lash va bekor qilish.
6. **Admin (`Admin Dishes` & `Admin Orders`)** — Taomlar CRUD va barcha buyurtmalarni boshqarish (statusini yangilash).

---

## 3. Endpointlar ro'yxati

### 3.1. Autentifikatsiya va Tokenlar

| Metod | Endpoint | Auth | Tavsif |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/register/` | Ixtiyoriy | Yangi foydalanuvchini ro'yxatdan o'tkazish |
| `POST` | `/api/verify/` | Ixtiyoriy | Email orqali yuborilgan 6 xonali OTP kodni tasdiqlash |
| `POST` | `/api/login/` | Yo'q | Login (`username`, `password`) orqali `access` va `refresh` token olish |
| `POST` | `/api/refresh/` | Yo'q | `refresh` token orqali yangi `access` token olish |
| `POST` | `/token/` | Yo'q | JWT `access` va `refresh` token juftligini olish (SimpleJWT) |
| `POST` | `/refresh-token/` | Yo'q | `refresh` tokenni yangilash (SimpleJWT) |
| `POST` | `/verify-token/` | Yo'q | JWT tokenning yaroqliligini tekshirish (SimpleJWT) |

**So'rov/Javob namunalari:**
- `POST /api/register/` -> Request: `Register` (`username`, `full_name`, `password`, `confirm_password`, ixtiyoriy `email`) -> `200 OK`
- `POST /api/verify/` -> Request: `VerifyOTP` (`email`, `code` [6 belgi]) -> `200 OK`
- `POST /api/login/` (va `POST /token/`) -> Request: `{"username": "...", "password": "..."}` -> `200 OK`: `{"access": "...", "refresh": "..."}`
- `POST /api/refresh/` (va `POST /refresh-token/`) -> Request: `{"refresh": "..."}` -> `200 OK`: `{"access": "...", "refresh": "..."}`
- `POST /verify-token/` -> Request: `{"token": "..."}` -> `200 OK`

---

### 3.2. Foydalanuvchi profili (`Me`)

| Metod | Endpoint | Auth | Tavsif |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/me/` | JWT | Joriy foydalanuvchi profilini olish |
| `PUT` | `/api/me/` | JWT | Profilni to'liq yangilash (`Me`) |
| `PATCH` | `/api/me/` | JWT | Profilni qisman yangilash (`PatchedMe`) |

---

### 3.3. Kategoriyalar (`Category`)

| Metod | Endpoint | Auth | Parametrlar | Tavsif |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/category/` | JWT | `page` (query, integer) | Kategoriyalar ro'yxatini olish (`PaginatedCategoryList`) |

---

### 3.4. Kartalar (`Cards`)

| Metod | Endpoint | Auth | Parametrlar | Tavsif |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/cards/` | JWT | `page` (query, integer) | Foydalanuvchi kartalari ro'yxati (`PaginatedCardList`) |
| `POST` | `/api/cards/` | JWT | — | Yangi karta qo'shish (`Card`) -> `201 Created` |
| `POST` | `/api/cards/{id}/topup/` | JWT | `id` (path, integer) | Karta balansini to'ldirish -> `200 OK` (bo'sh body) |

---

### 3.5. Buyurtmalar (`Orders`)

| Metod | Endpoint | Auth | Parametrlar | Tavsif |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/orders/` | JWT | `page` (query, integer) | Foydalanuvchi buyurtmalari ro'yxati (`PaginatedOrderList`) |
| `POST` | `/api/orders/` | JWT | — | Yangi buyurtma yaratish (`Order`) -> `201 Created` |
| `GET` | `/api/orders/{id}/` | JWT | `id` (path, integer) | Bitta buyurtma tafsilotlarini olish (`Order`) |
| `POST` | `/api/orders/{id}/pay/` | JWT | `id` (path, integer) | Buyurtmani to'lash -> `200 OK` (bo'sh body) |
| `POST` | `/api/orders/{id}/cancel/` | JWT | `id` (path, integer) | Buyurtmani bekor qilish -> `200 OK` (bo'sh body) |

---

### 3.6. Admin paneli (`Admin`)

#### Taomlar (`/api/admin/dishes/`)

| Metod | Endpoint | Auth | Parametrlar | Tavsif |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dishes/` | JWT | `page` (query, integer) | Barcha taomlar ro'yxati (`PaginatedAdminDishList`) |
| `POST` | `/api/admin/dishes/` | JWT | — | Yangi taom qo'shish (`AdminDish`) -> `201 Created` |
| `GET` | `/api/admin/dishes/{id}/` | JWT | `id` (path, integer) | Taom tafsilotlarini olish (`AdminDish`) |
| `PUT` | `/api/admin/dishes/{id}/` | JWT | `id` (path, integer) | Taomni to'liq yangilash (`AdminDish`) |
| `PATCH` | `/api/admin/dishes/{id}/` | JWT | `id` (path, integer) | Taomni qisman yangilash (`PatchedAdminDish`) |
| `DELETE` | `/api/admin/dishes/{id}/` | JWT | `id` (path, integer) | Taomni o'chirish -> `204 No Content` |

#### Buyurtmalar (`/api/admin/orders/`)

| Metod | Endpoint | Auth | Parametrlar | Tavsif |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/orders/` | JWT | `page` (query, integer) | Barcha buyurtmalar ro'yxati (`PaginatedAdminOrderList`) |
| `PUT` | `/api/admin/orders/{id}/status/` | JWT | `id` (path, integer) | Buyurtma statusini yangilash (`AdminOrderStatusUpdate`) |
| `PATCH` | `/api/admin/orders/{id}/status/` | JWT | `id` (path, integer) | Buyurtma statusini qisman yangilash (`PatchedAdminOrderStatusUpdate`) |

---

## 4. Ma'lumot modellari (Schemas)

### `Me` / `PatchedMe`
| Maydon | Turi | Cheklov / Izoh |
| :--- | :--- | :--- |
| `id` | `string (uuid)` | `readOnly`, majburiy |
| `username` | `string` | `maxLength: 20`, majburiy |
| `email` | `string (email) \| "" \| null` | `maxLength: 254`, ixtiyoriy |
| `full_name` | `string` | `maxLength: 255`, majburiy |

### `Register`
| Maydon | Turi | Cheklov / Izoh |
| :--- | :--- | :--- |
| `username` | `string` | `maxLength: 20`, majburiy |
| `email` | `string (email) \| "" \| null` | `maxLength: 254`, ixtiyoriy |
| `full_name` | `string` | `maxLength: 255`, majburiy |
| `password` | `string` | `maxLength: 128`, majburiy |
| `confirm_password` | `string` | majburiy |

### `VerifyOTP`
| Maydon | Turi | Cheklov / Izoh |
| :--- | :--- | :--- |
| `email` | `string (email)` | majburiy |
| `code` | `string` | `minLength: 6`, `maxLength: 6`, majburiy |

### `Category`
| Maydon | Turi | Cheklov / Izoh |
| :--- | :--- | :--- |
| `name` | `string` | `maxLength: 100`, majburiy |

### `AdminDish` / `PatchedAdminDish`
| Maydon | Turi | Cheklov / Izoh |
| :--- | :--- | :--- |
| `id` | `integer` | `readOnly`, majburiy |
| `name` | `string` | `maxLength: 120`, majburiy |
| `price` | `integer (int64)` | majburiy |
| `Category` | `integer` | Kategoriya ID si (e'tibor bering: bosh harf bilan `Category`), majburiy |

### `Card`
| Maydon | Turi | Cheklov / Izoh |
| :--- | :--- | :--- |
| `id` | `integer` | `readOnly`, majburiy |
| `number` | `string` | `maxLength: 20`, majburiy |
| `masked_number` | `string` | `readOnly`, majburiy |
| `balance` | `integer (int64)` | ixtiyoriy |

### `OrderItem`
| Maydon | Turi | Cheklov / Izoh |
| :--- | :--- | :--- |
| `id` | `integer` | `readOnly`, majburiy |
| `dish` | `integer` | Taom ID si, majburiy |
| `dish_name` | `string` | `readOnly`, majburiy |
| `quantity` | `integer (int64)` | majburiy |
| `price` | `integer (int64)` | majburiy |

### `Order`
| Maydon | Turi | Cheklov / Izoh |
| :--- | :--- | :--- |
| `id` | `integer` | `readOnly`, majburiy |
| `user` | `string (uuid)` | majburiy |
| `total_price` | `integer (int64)` | ixtiyoriy |
| `status` | `StatusEnum` | ixtiyoriy |
| `is_paid` | `boolean` | ixtiyoriy |
| `created_at` | `string (date-time)` | `readOnly`, majburiy |
| `items` | `OrderItem[]` | majburiy |

### `AdminOrder`
| Maydon | Turi | Cheklov / Izoh |
| :--- | :--- | :--- |
| `id` | `integer` | `readOnly`, majburiy |
| `user` | `string (uuid)` | majburiy |
| `total_price` | `integer (int64)` | ixtiyoriy |
| `status` | `StatusEnum` | ixtiyoriy |
| `is_paid` | `boolean` | ixtiyoriy |
| `created_at` | `string (date-time)` | `readOnly`, majburiy |

### `AdminOrderStatusUpdate` / `PatchedAdminOrderStatusUpdate`
| Maydon | Turi | Cheklov / Izoh |
| :--- | :--- | :--- |
| `status` | `StatusEnum` | ixtiyoriy |

### `StatusEnum`
- `"yangi"` — Yangi
- `"tayyorlanmoqda"` — Tayyorlanmoqda
- `"bekor_qilindi"` — Bekor qilindi

---

## 5. Tekshiruv natijalari va muhim eslatmalar

- `POST /api/login/` orqali `buzzy` / `1` hisobi bilan kirish muvaffaqiyatli (`200 OK`, `access` va `refresh` tokenlar qaytdi).
- `GET /api/me/`, `GET /api/category/`, `GET /api/cards/`, `GET /api/orders/`, `GET /api/admin/dishes/`, `GET /api/admin/orders/` endpointlari `200 OK` qaytardi (hozircha bazada yozuvlar soni `count: 0`).
- **E'tiborli jihatlar (frontend integratsiya uchun):**
  1. `AdminDish` modelida kategoriya maydoni kichik harf bilan emas, `Category` ko'rinishida berilgan.
  2. `/api/cards/{id}/topup/`, `/api/orders/{id}/pay/`, `/api/orders/{id}/cancel/` endpointlarida OpenAPI schemada request body va response body tavsiflanmagan (`No response body`).
  3. Oddiy foydalanuvchilar uchun alohida ochiq `dishes` ro'yxati endpointi schemada yo'q — taomlar faqat `/api/admin/dishes/` ostida ko'rsatilgan.
  4. Token olish va yangilash uchun ham `/api/login/`, `/api/refresh/`, ham `/token/`, `/refresh-token/`, `/verify-token/` endpointlari mavjud.
