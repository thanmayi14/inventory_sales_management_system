# 📦 Inventory Sales Management System

A full-stack web application developed to manage inventory, products, suppliers, customers, purchases, sales, and stock levels efficiently.

The system provides secure authentication, role-based access control, automatic stock management, and sales and purchase reports.

## 🚀 Features

- User registration and login authentication
- Secure password hashing using bcrypt
- JWT-based authentication
- Role-based access control (Admin and Employee)
- Product management (Add, View, Update, Delete)
- Category management
- Supplier management
- Customer management
- Purchase management
- Sales management
- Automatic stock updates after purchases and sales
- Stock availability validation
- Prevention of sales exceeding available stock
- Dashboard and reports
- Password change functionality
- Protected API endpoints
- Input validation and error handling
- Login rate limiting

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3

### Backend
- Node.js
- Express.js
- REST API
- MySQL2
- JSON Web Token (JWT)
- bcryptjs

### Database
- MySQL
- MySQL Workbench

### Development Tools
- Visual Studio Code
- Postman
- Git and GitHub

## 📁 Project Structure

```text
inventory_sales_management_system/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/thanmayi14/inventory_sales_management_system.git
```

Navigate into the project folder:

```bash
cd inventory_sales_management_system
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend folder.

Configure your environment variables:

```env
PORT=5000
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=your_database_name
JWT_SECRET=your_long_random_secret
```

Replace the example values with your actual local configuration.

### 3. Database Setup

1. Open MySQL Workbench.
2. Create the project database.
3. Execute or import the project's SQL schema.
4. Configure the database credentials in the backend `.env` file.
5. Make sure your MySQL server is running.

### 4. Start the Backend Server

Run the start command configured in your backend `package.json`.

For example:

```bash
npm start
```

### 5. Frontend Setup

Open a new terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal to access the application.

## 🔐 Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Role-based authorization
- Protected backend routes
- Login rate limiting
- Input validation
- Parameterized SQL queries
- Token invalidation after password changes

## 👥 User Roles

### Admin
- Manage products
- Manage categories
- Manage suppliers
- Manage customers
- Create purchases
- Create sales
- Access administrative operations
- View reports

### Employee
- Access permitted inventory operations
- View products, purchases, and sales
- Access permitted customer operations
- Restricted from administrative operations

## 📊 Inventory Management

The application maintains stock quantities automatically.

- Purchase transactions increase product stock.
- Sales transactions decrease product stock.
- The system validates available stock before processing sales.
- Overselling is prevented through stock validation.

## 🧪 Testing

The application has been tested for:

- Authentication and authorization
- Invalid and expired JWT handling
- Password change and token invalidation
- Login rate limiting
- SQL injection attempts
- Product validation
- Duplicate product SKU handling
- Role-based access restrictions
- Purchase and sales operations
- Stock consistency
- Sales stock availability validation

## 🔮 Future Enhancements

- PDF and Excel report exports
- Advanced dashboard analytics
- Low-stock notifications
- Barcode scanning
- Cloud deployment
- Improved reporting and data visualization

## 👨‍💻 Author

**Thanmayi**

GitHub: [@thanmayi14](https://github.com/thanmayi14)

## 📌 Repository

[Inventory Sales Management System](https://github.com/thanmayi14/inventory_sales_management_system)

---

⭐ If you find this project useful, consider giving the repository a star!