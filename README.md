# FreshStock – Smart Inventory Management and Waste Reduction System

## About the Project

FreshStock is a web-based inventory management system designed for small retailers and local vendors. It helps vendors manage their products, monitor stock levels, track expiry dates, and record food waste.

The main aim of FreshStock is to reduce food waste and help vendors manage their inventory efficiently.

## Features

- **Product Management:** Add, update, view, and delete products.
- **Stock Monitoring:** Check available stock and identify low-stock products.
- **Expiry Tracking:** Calculate product expiry dates using purchase dates and shelf life.
- **Sell First Recommendations:** Identify products that are close to expiry.
- **Waste Tracking:** Record spoiled, expired, damaged, and other wasted products.
- **Waste Loss Calculation:** Calculate the estimated financial loss due to waste.
- **Monthly Reports:** View monthly waste records and financial loss.
- **Vendor Account:** Save and manage vendor details.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML
- CSS

### Backend
- Node.js
- Express.js
- REST APIs

### Database
- MongoDB Atlas
- Mongoose

## Project Structure

```text
FreshStock/
├── backend/
│   ├── models/
│   ├── routes/
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── .gitignore
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/kritikasarathe03/FreshStock.git
```

### 2. Backend Setup

```bash
cd FreshStock/backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd FreshStock/frontend
npm install
npm run dev
```

Open the local URL shown in the terminal.

## Future Enhancements

- Improve inventory analytics.
- Add advanced waste prediction features.
- Generate downloadable reports.
- Improve the user interface and experience.

## Author

Kritika Sarathe

B.Tech – Computer Science and Engineering

Medi-Caps University, Indore
