**Project Architecture**



Inventory-Sales-System/

│

├── frontend/                (React Application)

├── backend/                 (Node + Express)

├── database/                (SQL Scripts)

├── docs/                    (Project Documents)

├── README.md

└── .gitignore



📁 Frontend (React)



frontend/

│

├── public/

│   ├── index.html

│   ├── favicon.ico

│   └── logo.png

│

├── src/

│   │

│   ├── assets/

│   │   ├── images/

│   │   ├── icons/

│   │   └── styles/

│   │

│   ├── components/

│   │   ├── Navbar/

│   │   │     ├── Navbar.jsx

│   │   │     └── Navbar.css

│   │   │

│   │   ├── Sidebar/

│   │   │     ├── Sidebar.jsx

│   │   │     └── Sidebar.css

│   │   │

│   │   ├── Footer/

│   │   ├── Loader/

│   │   ├── Modal/

│   │   ├── Table/

│   │   └── ProtectedRoute.jsx

│   │

│   ├── layouts/

│   │   ├── AdminLayout.jsx

│   │   └── AuthLayout.jsx

│   │

│   ├── pages/

│   │

│   │   ├── Auth/

│   │   │      ├── Login.jsx

│   │   │      └── ForgotPassword.jsx

│   │   │

│   │   ├── Dashboard/

│   │   │      └── Dashboard.jsx

│   │   │

│   │   ├── Users/

│   │   │      ├── UserList.jsx

│   │   │      ├── AddUser.jsx

│   │   │      └── EditUser.jsx

│   │   │

│   │   ├── Categories/

│   │   │      ├── CategoryList.jsx

│   │   │      ├── AddCategory.jsx

│   │   │      └── EditCategory.jsx

│   │   │

│   │   ├── Suppliers/

│   │   │      ├── SupplierList.jsx

│   │   │      ├── AddSupplier.jsx

│   │   │      └── EditSupplier.jsx

│   │   │

│   │   ├── Products/

│   │   │      ├── ProductList.jsx

│   │   │      ├── AddProduct.jsx

│   │   │      ├── EditProduct.jsx

│   │   │      └── ProductDetails.jsx

│   │   │

│   │   ├── Customers/

│   │   │      ├── CustomerList.jsx

│   │   │      ├── AddCustomer.jsx

│   │   │      └── EditCustomer.jsx

│   │   │

│   │   ├── Purchases/

│   │   │      ├── PurchaseList.jsx

│   │   │      ├── NewPurchase.jsx

│   │   │      └── PurchaseDetails.jsx

│   │   │

│   │   ├── Sales/

│   │   │      ├── SalesList.jsx

│   │   │      ├── NewSale.jsx

│   │   │      └── Invoice.jsx

│   │   │

│   │   ├── Reports/

│   │   │      ├── SalesReport.jsx

│   │   │      ├── PurchaseReport.jsx

│   │   │      ├── StockReport.jsx

│   │   │      └── ProfitReport.jsx

│   │   │

│   │   └── Profile/

│   │          └── Profile.jsx

│   │

│   ├── services/

│   │   ├── api.js

│   │   ├── authAPI.js

│   │   ├── productAPI.js

│   │   ├── supplierAPI.js

│   │   ├── categoryAPI.js

│   │   ├── customerAPI.js

│   │   ├── purchaseAPI.js

│   │   ├── salesAPI.js

│   │   └── reportAPI.js

│   │

│   ├── context/

│   │      └── AuthContext.jsx

│   │

│   ├── hooks/

│   │      └── useAuth.js

│   │

│   ├── utils/

│   │      ├── constants.js

│   │      └── helpers.js

│   │

│   ├── App.jsx

│   ├── main.jsx

│   └── routes.jsx

│

├── package.json

└── vite.config.js (or CRA files)



📁 Backend (Express)



backend/

│

├── config/

│     ├── db.js

│     └── dotenv.js

│

├── controllers/

│     ├── authController.js

│     ├── userController.js

│     ├── categoryController.js

│     ├── supplierController.js

│     ├── productController.js

│     ├── customerController.js

│     ├── purchaseController.js

│     ├── saleController.js

│     └── reportController.js

│

├── routes/

│     ├── authRoutes.js

│     ├── userRoutes.js

│     ├── categoryRoutes.js

│     ├── supplierRoutes.js

│     ├── productRoutes.js

│     ├── customerRoutes.js

│     ├── purchaseRoutes.js

│     ├── saleRoutes.js

│     └── reportRoutes.js

│

├── middleware/

│     ├── authMiddleware.js

│     ├── roleMiddleware.js

│     ├── errorMiddleware.js

│     └── uploadMiddleware.js

│

├── models/

│     ├── userModel.js

│     ├── categoryModel.js

│     ├── supplierModel.js

│     ├── productModel.js

│     ├── customerModel.js

│     ├── purchaseModel.js

│     ├── purchaseItemModel.js

│     ├── saleModel.js

│     └── saleItemModel.js

│

├── services/

│     ├── authService.js

│     ├── inventoryService.js

│     ├── purchaseService.js

│     ├── salesService.js

│     └── reportService.js

│

├── validations/

│     ├── authValidation.js

│     ├── productValidation.js

│     └── customerValidation.js

│

├── uploads/

│     └── products/

│

├── utils/

│     ├── jwt.js

│     ├── hashPassword.js

│     └── response.js

│

├── app.js

├── server.js

├── package.json

└── .env



📁 Database



database/

│

├── schema.sql

├── sample\_data.sql

├── triggers.sql

├── procedures.sql

├── views.sql

├── indexes.sql

└── backup.sql



###### tables in this order:



1. Users -10
2. Categories -15
3. Suppliers -25
4. Products -300
5. Customers -300
6. Purchases -500
7. Purchase\_Items -2000
8. Sales -1000
9. Sale\_Items -4000

