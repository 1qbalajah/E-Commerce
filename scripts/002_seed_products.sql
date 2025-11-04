-- Seed sample products for the e-commerce store
INSERT INTO public.products (name, description, price, image_url, stock_quantity, category)
VALUES
  (
    'Wireless Headphones',
    'Premium noise-cancelling wireless headphones with 30-hour battery life',
    199.99,
    '/placeholder.svg?height=300&width=300',
    50,
    'Electronics'
  ),
  (
    'Smart Watch',
    'Advanced fitness tracking smartwatch with heart rate monitor',
    349.99,
    '/placeholder.svg?height=300&width=300',
    30,
    'Electronics'
  ),
  (
    'Laptop Stand',
    'Ergonomic aluminum laptop stand for better posture',
    49.99,
    '/placeholder.svg?height=300&width=300',
    100,
    'Accessories'
  ),
  (
    'USB-C Hub',
    '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader',
    79.99,
    '/placeholder.svg?height=300&width=300',
    75,
    'Accessories'
  ),
  (
    'Mechanical Keyboard',
    'RGB backlit mechanical keyboard with cherry switches',
    129.99,
    '/placeholder.svg?height=300&width=300',
    60,
    'Electronics'
  ),
  (
    'Desk Lamp',
    'LED desk lamp with adjustable brightness and color temperature',
    59.99,
    '/placeholder.svg?height=300&width=300',
    45,
    'Accessories'
  );
