-- Sample data based on your original inventory
-- Run this after creating the schema in Supabase

-- Sample suppliers
INSERT INTO suppliers (name, contact_info) VALUES
('Ancient Scrolls & Fine Art', 'Contact: Ancient Art Specialists'),
('Frances Roper', 'Contact: Antique Dealer'),
('Chinoiserie Collectables', 'Contact: Asian Art Imports');

-- Sample customers
INSERT INTO customers (name, customer_type) VALUES
('Gabbertas', 'retail'),
('Private Collector A', 'wholesale'),
('Design Studio B', 'designer');

-- Sample collections
INSERT INTO collections (name, description) VALUES
('Antiques', 'Historical antique pieces'),
('Art', 'Fine art and paintings'),
('QD Designs', 'Curated design pieces'),
('Panels', 'Decorative panels and screens');

-- Sample products
INSERT INTO products (sku, image_code, description, collection_id, material, colour, colour_inside, hardware, origin, circa, height, width, depth, cbm_per_pc, uom, subcollection, long_description) VALUES
('ART-AP-ASF-136', 'ASF-136', 'Ancestral Family Group', 2, 'Sour Paper', 'Handpainted', NULL, NULL, 'Fujian', 'Mid 19th Century', 1.50, 0.97, 0.03, 0.04, '1', 'Art', NULL),
('ART-AP-ASF-138', 'ASF-138', 'Ancestral Portrait Painting - Framed', 2, 'Sour Paper', 'Handpainted', NULL, NULL, 'Fujian', 'Mid 19th Century', 1.71, 1.13, 0.03, 0.06, '1', 'Art', NULL),
('ART-EMB-FND-85', 'FND-85', 'Embroided Childs Collar - Framed', 2, 'Silk', NULL, NULL, NULL, 'Far East', 'Early 20th Century', 0.44, 0.44, 0.02, 0.00, '1', 'Art', NULL),
('ART-MAO-CC-1A', 'CC-1A', 'Mao Badge - Small - Framed', 2, 'Composite', NULL, NULL, NULL, 'Far East', 'Mid 20th Century', 0.18, 0.16, 0.02, 0.00, '1', 'Art', NULL),
('ART-ORN-FNR', 'ART-ORN-FNR', 'Latticework Decorative Panels - Set of 3', 4, 'Cypress', 'Black, Red & Gold', NULL, NULL, 'Shanxi', 'Early 20th Century', 0.82, 0.24, 0.03, 0.01, '1', 'Panels', 'Smaller Panel - H26 x W42 x D3.5 cm');

-- Sample purchase orders
INSERT INTO purchase_orders (po_number, supplier_id, order_date, status, buy_currency, total_amount, notes) VALUES
('PO101771', 1, '2012-11-02', 'received', 'HKD', 8250.00, 'Ancient art pieces order'),
('PO101773', 3, '2012-11-02', 'received', 'HKD', 1600.00, 'Mao badges collection'),
('PO101775', 2, '2012-11-02', 'received', 'HKD', 4730.00, 'Taoist warrior painting'),
('Frances - PC', 2, '2013-05-21', 'received', 'HKD', 1250.00, 'Private collection pieces');

-- Sample inventory
INSERT INTO inventory (product_id, po_id, qty_ordered, qty_received, stock_count, stock_count_date, buy_unit_price, buy_unit_price_gbp, inventory_status, location, shipment_code, priority, action_flag_1, action_flag_2) VALUES
(1, 1, 1, 1, 0, NULL, 4350.00, 361.05, 'Available - SOR', 'Delivered - SOR', 'RCVD', NULL, NULL, NULL),
(2, 1, 1, 1, 1, '2013-08-15', 3900.00, 323.70, 'Available', 'In Warehouse', 'RCVD', NULL, NULL, NULL),
(3, NULL, 1, 1, 1, '2013-08-15', NULL, NULL, 'Available', 'In Warehouse', 'RCVD', NULL, NULL, NULL),
(4, 2, 1, 1, 1, '2013-08-15', 320.00, 26.56, 'Available', 'In Warehouse', 'RCVD', NULL, 'Outlet', NULL),
(5, NULL, 1, 1, 0, NULL, 1250.00, 100.16, 'Available', 'In Warehouse', 'UK', NULL, 'Label Needed', NULL);

-- Sample pricing tiers
INSERT INTO pricing_tiers (product_id, sell_currency, outlet_price, sale_price, wholesale_60_price, trade_plus_50_price, trade_designer_40_price, discount_20_price, rrp_incl_vat, effective_date) VALUES
(1, 'GBP', NULL, NULL, 1000.00, 1250.00, 1500.00, 2000.00, 2500.00, '2012-11-02'),
(2, 'GBP', NULL, NULL, 1196.00, 1495.00, 1794.00, 2392.00, 2990.00, '2012-11-02'),
(3, 'GBP', NULL, NULL, 66.00, 75.00, 90.00, 120.00, 150.00, '2012-11-02'),
(4, 'GBP', NULL, NULL, 22.00, 27.50, 33.00, 44.00, 55.00, '2012-11-02'),
(5, 'GBP', NULL, NULL, 270.00, 337.50, 405.00, 540.00, 675.00, '2013-05-21');