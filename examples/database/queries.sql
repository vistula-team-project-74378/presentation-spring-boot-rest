-- Practical SQL queries demonstrated in Topic A11 (Advanced 5.0 Track)

-- 1. Inner join: list every order with customer full name and computed line total
SELECT
    o.id AS order_id,
    c.first_name || ' ' || c.last_name AS customer_name,
    o.product_name,
    o.quantity,
    o.unit_price,
    (o.quantity * o.unit_price) AS line_total,
    o.status
FROM orders o
INNER JOIN customers c ON c.id = o.customer_id
ORDER BY o.id ASC;

-- 2. Left join with aggregation: order count and total spend per customer (includes zero-order customers)
SELECT
    c.id AS customer_id,
    c.first_name,
    c.last_name,
    COUNT(o.id) AS order_count,
    COALESCE(SUM(o.quantity * o.unit_price), 0.00) AS total_spent
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.first_name, c.last_name
ORDER BY total_spent DESC, c.id ASC;

-- 3. GROUP BY + HAVING: customers whose total order value exceeds 100.00
SELECT
    c.id,
    c.email,
    COUNT(o.id) AS order_count,
    SUM(o.quantity * o.unit_price) AS total_spent
FROM customers c
INNER JOIN orders o ON o.customer_id = c.id
WHERE o.status <> 'CANCELLED'
GROUP BY c.id, c.email
HAVING SUM(o.quantity * o.unit_price) > 100.00
ORDER BY total_spent DESC;

-- 4. Status breakdown: count and revenue by order lifecycle state (uses idx_orders_status)
SELECT
    status,
    COUNT(*) AS order_count,
    SUM(quantity * unit_price) AS status_revenue
FROM orders
GROUP BY status
ORDER BY status ASC;

-- 5. Case-insensitive customer search matching CustomerRepository.searchByName
SELECT id, first_name, last_name, email
FROM customers
WHERE LOWER(first_name) LIKE LOWER('%anna%')
   OR LOWER(last_name) LIKE LOWER('%anna%')
ORDER BY id ASC;
