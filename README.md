# PrePark – Smart Parking System

Full-stack parking reservation system with QR code entry/exit and ESP32 integration.

## Stack
- **Backend**: Node.js + Express + Socket.io
- **Database**: PostgreSQL
- **Frontend**: HTML/CSS/JavaScript (vanilla)
- **QR Code**: `qrcode` npm package

## Setup

### 1. Configure Database
Edit `backend/.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=prepark_db
DB_USER=postgres
DB_PASSWORD=your_password
```

### 2. Install & Initialize
```bash
cd backend
npm install
npm run init-db    # creates DB + tables + seed data
```

### 3. Start
```bash
npm run dev        # development (auto-reload)
# or
npm start          # production
```

Open http://localhost:3000

---

## API Reference

### Parkings
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/parkings` | List all parkings |
| GET | `/api/parkings/:id` | Get parking details |

### Bookings
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/bookings` | Create booking + entry QR |
| GET | `/api/bookings/:id` | Get booking |
| GET | `/api/bookings/phone/:phone` | Find by phone |
| GET | `/api/bookings/:id/exit-qr` | Generate exit QR |

### Payments
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/payments` | Process payment |
| GET | `/api/payments/booking/:id` | Get payment status |

### ESP32 Endpoints
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/esp32/entry` | Validate entry QR → open barrier |
| POST | `/api/esp32/exit` | Validate exit QR → calculate fee |
| POST | `/api/esp32/confirm-exit` | Confirm payment → open exit barrier |

---

## ESP32 Integration

### Entry scan
```http
POST /api/esp32/entry
Content-Type: application/json

{ "qr_data": "{\"id\":\"...\",\"token\":\"...\",\"type\":\"entry\"}" }
```
Response: `{ "action": "open" | "deny", "message": "..." }`

### Exit scan
```http
POST /api/esp32/exit
Content-Type: application/json

{ "qr_data": "{\"id\":\"...\",\"token\":\"...\",\"type\":\"exit\"}" }
```
Response: `{ "action": "payment_required", "total_amount": 30.00, "duration_hours": 5 }`

---

## Booking Flow
1. User fills booking form on website
2. Backend creates reservation + generates entry QR (base64)
3. QR code shown to user in modal
4. At entrance: ESP32 scans QR → POST `/api/esp32/entry` → barrier opens
5. When leaving: user goes to "Find My Booking", requests exit QR
6. At exit: ESP32 scans exit QR → POST `/api/esp32/exit` → fee calculated
7. User pays on website → POST `/api/payments`
8. POST `/api/esp32/confirm-exit` → exit barrier opens
9. Spot freed → real-time update via Socket.io
