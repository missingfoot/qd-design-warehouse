-- Inventory Management System Schema for Supabase
-- Run this in your Supabase SQL Editor

-- Enable RLS (Row Level Security) for all tables
-- You'll need to set up policies based on your auth requirements

-- Core entities
CREATE TABLE suppliers (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact_info TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE customers (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact_info TEXT,
    customer_type TEXT CHECK (customer_type IN ('retail', 'wholesale', 'trade', 'designer')) DEFAULT 'retail',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE collections (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    sku VARCHAR(50) UNIQUE NOT NULL,
    image_code VARCHAR(50),
    description TEXT,
    collection_id BIGINT REFERENCES collections(id),
    material VARCHAR(100),
    colour VARCHAR(100),
    colour_inside VARCHAR(100),
    hardware VARCHAR(100),
    origin VARCHAR(100),
    circa VARCHAR(100),
    height DECIMAL(10,2),
    width DECIMAL(10,2),
    depth DECIMAL(10,2),
    cbm_per_pc DECIMAL(10,4),
    uom VARCHAR(20) DEFAULT '1',
    subcollection VARCHAR(100),
    long_description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE purchase_orders (
    id BIGSERIAL PRIMARY KEY,
    po_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id BIGINT REFERENCES suppliers(id),
    order_date DATE,
    status TEXT CHECK (status IN ('pending', 'confirmed', 'received', 'cancelled')) DEFAULT 'pending',
    buy_currency VARCHAR(3),
    total_amount DECIMAL(15,2),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE inventory (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT REFERENCES products(id),
    po_id BIGINT REFERENCES purchase_orders(id),
    qty_ordered INTEGER,
    qty_received INTEGER DEFAULT 0,
    stock_count INTEGER DEFAULT 0,
    stock_count_date DATE,
    buy_unit_price DECIMAL(10,2),
    buy_unit_price_gbp DECIMAL(10,2),
    hardware_cost_rmb DECIMAL(10,2),
    hardware_cost_gbp DECIMAL(10,2),
    shipping_cost_allocation DECIMAL(10,2),
    inventory_status VARCHAR(50),
    location VARCHAR(100),
    shipment_code VARCHAR(50),
    priority VARCHAR(20),
    action_flag_1 VARCHAR(50),
    action_flag_2 VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE pricing_tiers (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT REFERENCES products(id),
    sell_currency VARCHAR(3),
    outlet_price DECIMAL(10,2),
    sale_price DECIMAL(10,2),
    wholesale_60_price DECIMAL(10,2),
    trade_plus_50_price DECIMAL(10,2),
    trade_designer_40_price DECIMAL(10,2),
    discount_20_price DECIMAL(10,2),
    rrp_incl_vat DECIMAL(10,2),
    effective_date DATE DEFAULT CURRENT_DATE
);

-- Document management system
CREATE TABLE document_types (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

CREATE TABLE documents (
    id BIGSERIAL PRIMARY KEY,
    document_number VARCHAR(100) NOT NULL,
    doc_type_id BIGINT REFERENCES document_types(id),
    customer_id BIGINT REFERENCES customers(id),
    supplier_id BIGINT REFERENCES suppliers(id),
    po_id BIGINT REFERENCES purchase_orders(id),
    document_date DATE,
    due_date DATE,
    currency VARCHAR(3),
    subtotal DECIMAL(15,2),
    discount_amount DECIMAL(15,2),
    tax_amount DECIMAL(15,2),
    total_amount DECIMAL(15,2),
    deposit_amount DECIMAL(15,2),
    balance_amount DECIMAL(15,2),
    status TEXT CHECK (status IN ('draft', 'sent', 'paid', 'partially_paid', 'cancelled')) DEFAULT 'draft',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE document_line_items (
    id BIGSERIAL PRIMARY KEY,
    document_id BIGINT REFERENCES documents(id) ON DELETE CASCADE,
    product_id BIGINT REFERENCES products(id),
    inventory_id BIGINT REFERENCES inventory(id),
    quantity INTEGER,
    unit_price DECIMAL(10,2),
    discount_percent DECIMAL(5,2),
    line_total DECIMAL(15,2)
);

-- Quality control tracking
CREATE TABLE quality_control (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT REFERENCES products(id),
    qc_date DATE,
    qc_description_chinese TEXT,
    qc_comments TEXT,
    wood_finish VARCHAR(100),
    painting_finish VARCHAR(100),
    design_finish VARCHAR(100),
    hardware_fitted BOOLEAN,
    photo_needed BOOLEAN,
    final_approval BOOLEAN,
    colour_chinese VARCHAR(100),
    colour_inside_chinese VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert document types
INSERT INTO document_types (code, name, description) VALUES
('OC', 'Order Confirmation', 'Customer order confirmation document'),
('OC_DISC', 'Order Confirmation - Discount', 'Order confirmation with discount applied'),
('PO', 'Purchase Order', 'Purchase order to suppliers'),
('INV_DEP', 'Invoice - Deposit', 'Deposit invoice requiring partial payment'),
('INV_BAL', 'Invoice - Balance', 'Balance invoice for remaining payment'),
('INV', 'Invoice', 'Standard invoice'),
('INV_DISC', 'Invoice - Discount', 'Invoice with discount applied'),
('CN', 'Credit Note', 'Credit note for returns or adjustments'),
('CDN', 'Collection & Delivery Note', 'Collection and delivery documentation'),
('DAN', 'Delivery Advice Note', 'Delivery advice and notification');

-- Create indexes for better performance
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_inventory_status ON inventory(inventory_status);
CREATE INDEX idx_documents_number ON documents(document_number);
CREATE INDEX idx_documents_date ON documents(document_date);
CREATE INDEX idx_documents_customer ON documents(customer_id);

-- Enable Row Level Security (RLS)
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_line_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE quality_control ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies (adjust based on your auth requirements)
-- For now, allow authenticated users to access all data
-- You should customize these policies based on your business rules

CREATE POLICY "Allow authenticated users to view suppliers" ON suppliers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to insert suppliers" ON suppliers FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update suppliers" ON suppliers FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view customers" ON customers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to insert customers" ON customers FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update customers" ON customers FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view collections" ON collections FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to insert collections" ON collections FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update collections" ON collections FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view products" ON products FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to insert products" ON products FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update products" ON products FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view purchase_orders" ON purchase_orders FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to insert purchase_orders" ON purchase_orders FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update purchase_orders" ON purchase_orders FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view inventory" ON inventory FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to insert inventory" ON inventory FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update inventory" ON inventory FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view pricing_tiers" ON pricing_tiers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to insert pricing_tiers" ON pricing_tiers FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update pricing_tiers" ON pricing_tiers FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view document_types" ON document_types FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view documents" ON documents FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to insert documents" ON documents FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update documents" ON documents FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view document_line_items" ON document_line_items FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to insert document_line_items" ON document_line_items FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update document_line_items" ON document_line_items FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view quality_control" ON quality_control FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to insert quality_control" ON quality_control FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated users to update quality_control" ON quality_control FOR UPDATE USING (auth.role() = 'authenticated');