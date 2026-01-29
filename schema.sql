-- 1. USERS
-- Role is strictly restricted to 'admin' only.
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    image TEXT,
    email VARCHAR(255) UNIQUE,
    email_verification_time BIGINT,
    phone VARCHAR(50),
    role VARCHAR(20) NOT NULL DEFAULT 'admin' CHECK (role = 'admin'),
    is_active BOOLEAN DEFAULT TRUE,
    organization_id INT,
    default_branch_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. ORGANIZATIONS
CREATE TABLE organizations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    legal_name VARCHAR(255) NOT NULL,
    country VARCHAR(100) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    owner_id INT NOT NULL,
    tax_id VARCHAR(50),
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

-- 3. BRANCHES
CREATE TABLE branches (
    id SERIAL PRIMARY KEY,
    organization_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    timezone VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (organization_id) REFERENCES organizations(id)
);

-- 4. CATEGORIES
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    branch_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    sort_order INT NOT NULL,
    FOREIGN KEY (branch_id) REFERENCES branches(id)
);

-- 5. PRODUCTS
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    branch_id INT NOT NULL,
    category_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    base_price DECIMAL(10, 2) NOT NULL,
    is_veg BOOLEAN NOT NULL,
    in_stock BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (branch_id) REFERENCES branches(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- 6. ORDERS
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    branch_id INT NOT NULL,
    order_number VARCHAR(50) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('dine_in', 'takeaway', 'qr')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('created', 'confirmed', 'preparing', 'ready', 'served', 'paid', 'cancelled')),
    subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0,
    tax DECIMAL(10, 2) NOT NULL DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    payment_status VARCHAR(20) NOT NULL CHECK (payment_status IN ('pending', 'paid', 'failed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (branch_id) REFERENCES branches(id)
);

-- 7. ORDER ITEMS
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'cooking', 'ready', 'served')),
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 8. PAYMENTS
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    method VARCHAR(20) NOT NULL CHECK (method IN ('cash', 'upi', 'card', 'split')),
    amount DECIMAL(10, 2) NOT NULL,
    transaction_ref VARCHAR(100),
    status VARCHAR(20) NOT NULL CHECK (status IN ('success', 'failed')),
    timestamp BIGINT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- Add Foreign Key Constraints for Users table (circular dependency handling)
ALTER TABLE users ADD CONSTRAINT fk_users_org FOREIGN KEY (organization_id) REFERENCES organizations(id);
ALTER TABLE users ADD CONSTRAINT fk_users_branch FOREIGN KEY (default_branch_id) REFERENCES branches(id);