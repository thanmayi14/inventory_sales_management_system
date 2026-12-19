from faker import Faker
import random
from datetime import datetime, timedelta

fake = Faker("en_IN")

# -----------------------------
# Configuration
# -----------------------------
NUM_USERS = 10
NUM_CATEGORIES = 15
NUM_SUPPLIERS = 25
NUM_PRODUCTS = 300
NUM_CUSTOMERS = 300
NUM_PURCHASES = 500
NUM_PURCHASE_ITEMS = 2000
NUM_SALES = 1000
NUM_SALE_ITEMS = 4000

OUTPUT_FILE = "sample_data.sql"

# -----------------------------
# Helper Functions
# -----------------------------

def random_date(start_days=730):
    """Return a random date within the last 'start_days' days."""
    start = datetime.now() - timedelta(days=start_days)
    end = datetime.now()

    random_seconds = random.randint(
        0,
        int((end - start).total_seconds())
    )

    return (
        start + timedelta(seconds=random_seconds)
    ).strftime("%Y-%m-%d")


def escape(text):
    """Escape single quotes for SQL."""
    if text is None:
        return ""
    return str(text).replace("'", "''")
sql = []

sql.append("USE inventory_sales_db;\n")

def add(statement):
    sql.append(statement + "\n")
# -----------------------------
# Users
# -----------------------------
roles = ["Admin", "Employee"]

for i in range(NUM_USERS):
    full_name = escape(fake.name())
    email = f"user{i+1}@inventory.com"
    password = "password123"
    role = "Admin" if i == 0 else random.choice(roles[1:])
    phone = fake.msisdn()[:10]

    add(f"""INSERT INTO users
(full_name,email,password,role,phone)
VALUES
('{full_name}','{email}','{password}','{role}','{phone}');""")

# -----------------------------
# Categories
# -----------------------------
categories = [
    "Electronics","Groceries","Stationery","Furniture",
    "Clothing","Sports","Footwear","Toys",
    "Books","Beauty","Kitchen","Automotive",
    "Healthcare","Pet Supplies","Accessories"
]

for cat in categories:
    add(f"""INSERT INTO categories
(category_name,description)
VALUES
('{cat}','{cat} Category');""")

# -----------------------------
# Suppliers
# -----------------------------
for i in range(NUM_SUPPLIERS):
    supplier = escape(fake.company())
    contact = escape(fake.name())
    email = f"supplier{i+1}@gmail.com"
    phone = fake.msisdn()[:10]
    address = escape(fake.city())

    add(f"""INSERT INTO suppliers
(supplier_name,contact_person,email,phone,address)
VALUES
('{supplier}','{contact}','{email}','{phone}','{address}');""")

# -----------------------------
# Products
# -----------------------------
product_prefix = [
    "Premium","Smart","Ultra","Classic",
    "Eco","Digital","Fresh","Pro",
    "Elite","Compact"
]

product_items = [
    "Laptop","Mouse","Keyboard","Monitor","Printer",
    "Rice","Sugar","Milk","Coffee","Tea",
    "Notebook","Pen","Chair","Table","Shoes",
    "T-Shirt","Football","Cricket Bat","Toy Car",
    "Novel","Face Wash","Mixer","Helmet","Medicine"
]

for i in range(NUM_PRODUCTS):

    name = f"{random.choice(product_prefix)} {random.choice(product_items)}"

    category_id = random.randint(1, NUM_CATEGORIES)
    supplier_id = random.randint(1, NUM_SUPPLIERS)

    sku = f"SKU{i+1:05d}"

    price = round(random.uniform(50,5000),2)

    stock = random.randint(20,300)

    reorder = random.randint(10,30)

    add(f"""INSERT INTO products
(product_name,category_id,supplier_id,sku,unit_price,stock_quantity,reorder_level)
VALUES
('{name}',
{category_id},
{supplier_id},
'{sku}',
{price},
{stock},
{reorder});""")

# -----------------------------
# Customers
# -----------------------------
for i in range(NUM_CUSTOMERS):

    name = escape(fake.name())

    email = f"customer{i+1}@gmail.com"

    phone = fake.msisdn()[:10]

    address = escape(fake.city())

    add(f"""INSERT INTO customers
(customer_name,email,phone,address)
VALUES
('{name}',
'{email}',
'{phone}',
'{address}');""")
# -----------------------------
# Purchases
# -----------------------------
for i in range(NUM_PURCHASES):

    supplier_id = random.randint(1, NUM_SUPPLIERS)
    purchase_date = random_date()
    total_amount = round(random.uniform(5000, 100000), 2)

    add(f"""INSERT INTO purchases
(supplier_id,purchase_date,total_amount)
VALUES
({supplier_id},
'{purchase_date}',
{total_amount});""")
# -----------------------------
# Purchase Items
# -----------------------------
for i in range(NUM_PURCHASE_ITEMS):

    purchase_id = random.randint(1, NUM_PURCHASES)
    product_id = random.randint(1, NUM_PRODUCTS)

    quantity = random.randint(5, 50)
    cost_price = round(random.uniform(50, 3000), 2)

    add(f"""INSERT INTO purchase_items
(purchase_id,product_id,quantity,cost_price)
VALUES
({purchase_id},
{product_id},
{quantity},
{cost_price});""")
# -----------------------------
# Sales
# -----------------------------
for i in range(NUM_SALES):

    customer_id = random.randint(1, NUM_CUSTOMERS)
    sale_date = random_date()
    total_amount = round(random.uniform(500, 25000), 2)

    add(f"""INSERT INTO sales
(customer_id,sale_date,total_amount)
VALUES
({customer_id},
'{sale_date}',
{total_amount});""")
# -----------------------------
# Sale Items
# -----------------------------
for i in range(NUM_SALE_ITEMS):

    sale_id = random.randint(1, NUM_SALES)
    product_id = random.randint(1, NUM_PRODUCTS)

    quantity = random.randint(1, 10)
    selling_price = round(random.uniform(100, 5000), 2)

    add(f"""INSERT INTO sale_items
(sale_id,product_id,quantity,selling_price)
VALUES
({sale_id},
{product_id},
{quantity},
{selling_price});""")

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    f.writelines(sql)

print(f"{OUTPUT_FILE} generated successfully!")
