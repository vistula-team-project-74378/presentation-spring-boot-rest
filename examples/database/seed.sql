-- Reference seed dataset matching Flyway migration V2__seed_demo_data.sql

INSERT INTO customers (first_name, last_name, email)
VALUES
    ('John', 'Kowalski', 'john.kowalski@example.com'),
    ('Anna', 'Nowak', 'anna.nowak@example.com'),
    ('Piotr', 'Zielinski', 'piotr.zielinski@example.com');

INSERT INTO orders (customer_id, product_name, quantity, unit_price, status)
VALUES
    (1, 'Wireless Keyboard', 2, 49.50, 'PAID'),
    (1, 'USB-C Hub', 1, 89.00, 'PENDING'),
    (2, 'Monitor Stand', 1, 129.00, 'SHIPPED'),
    (3, 'Notebook Pack', 3, 19.00, 'PENDING');
