# Inventory Management System

Full-stack inventory application built with React (Vite), Django REST Framework, JWT authentication, and MySQL.

## Features
- JWT login and authenticated API access
- Dashboard with product, stock, and low-stock summaries
- Product CRUD (SKU, category, supplier, price, quantity, reorder level)
- Category and supplier CRUD
- Stock-in / stock-out movements with quantity validation
- Search and low-stock filtering
- MySQL database configuration through environment variables

## Requirements
- Python 3.10+
- Node.js 18+
- MySQL 8+

## 1. Create the MySQL database
Run this in MySQL:

```sql
CREATE DATABASE inventory_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or execute `database/database.sql`.

## 2. Backend setup

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and set your MySQL username/password and Django secret key.

```bash
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Backend API: `http://127.0.0.1:8000/api/`  
Django admin: `http://127.0.0.1:8000/admin/`

## 3. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

The frontend uses `VITE_API_URL` from `frontend/.env` if present. Default API URL is `http://127.0.0.1:8000/api`.

## API overview

All endpoints except login and token refresh require `Authorization: Bearer <access_token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/token/` | Obtain access and refresh tokens |
| POST | `/api/auth/token/refresh/` | Refresh access token |
| GET | `/api/dashboard/` | Dashboard summary |
| GET/POST | `/api/products/` | List/create products |
| GET/PUT/PATCH/DELETE | `/api/products/{id}/` | Product details/update/delete |
| GET/POST | `/api/categories/` | List/create categories |
| GET/PUT/PATCH/DELETE | `/api/categories/{id}/` | Category details/update/delete |
| GET/POST | `/api/suppliers/` | List/create suppliers |
| GET/PUT/PATCH/DELETE | `/api/suppliers/{id}/` | Supplier details/update/delete |
| GET/POST | `/api/stock-movements/` | List/create stock movements |

## Notes
- Create a user with `createsuperuser`, then sign in through the React login page.
- Stock movements update product quantity transactionally. Stock-out requests are rejected if there is insufficient stock.
- For production, set `DEBUG=False`, use a strong `SECRET_KEY`, configure `ALLOWED_HOSTS`, serve over HTTPS, and configure proper CORS origins.
- The development CORS configuration allows localhost Vite origins. Adjust `CORS_ALLOWED_ORIGINS` for deployment.
