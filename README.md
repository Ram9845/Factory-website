# 👖 Pants Masters — Jeans/Pants Factory E-Commerce Website

## Screenshots

### Customer Website — Product Catalog
![Customer Website - Product Catalog](images/user.png)

### Admin Portal — Wholesale Order Management
![Admin Portal - Order Management](images/admin.png)

## Tech Stack

| Layer     | Technology                                       |
|-----------|--------------------------------------------------|
| Frontend  | Vanilla HTML + CSS + JavaScript (SPA, hash-routing) |
| Backend   | Node.js + Express.js                             |
| Database  | MongoDB (products) + PostgreSQL (users, orders, payments) |
| Auth      | JWT + bcryptjs, Google OAuth                     |

## Prerequisites

- **Node.js** ≥ 18.x
- **MongoDB** running locally on port `27017`
- **PostgreSQL** running locally on port `5432`

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/jeans-factory-website.git
cd jeans-factory-website
```

### 2. Setup the backend

```bash
cd backend
cp .env.example .env     # then edit .env with your actual credentials
npm install
```

### 3. Setup the frontend

```bash
cd frontend
# no npm install needed — uses npx serve
```

### 4. Run the app

Open **two terminals**:

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run backend

# Terminal 2 — Frontend (port 3000)
cd frontend
npm run frontend
```

Then open **http://localhost:3000** in your browser.

## Project Structure

```
jeans-factory-website/
├── backend/
│   ├── config/          # Database connections (MongoDB + PostgreSQL)
│   ├── middleware/       # JWT auth middleware
│   ├── models/          # Mongoose models
│   ├── routes/          # Express API routes
│   ├── server.js        # Entry point
│   └── .env.example     # Environment variable template
├── frontend/
│   ├── public/          # index.html (SPA entry)
│   └── src/
│       ├── css/         # Stylesheets
│       ├── js/          # App logic, API layer
│       ├── components/  # Reusable HTML + JS components
│       ├── pages/       # HTML page fragments
│       └── assets/      # Product images
└── README.md
```

## API Endpoints

| Route              | Methods           | Database   | Description          |
|--------------------|-------------------|------------|----------------------|
| `/api/auth`        | POST, GET         | PostgreSQL | Signup, Login, OAuth |
| `/api/products`    | GET, POST, PUT, DELETE | MongoDB | Product CRUD        |
| `/api/orders`      | POST, GET         | PostgreSQL | Order management     |
| `/api/inquiries`   | POST, GET, PUT    | PostgreSQL | Contact inquiries    |

## License

This project is proprietary. All rights reserved.
