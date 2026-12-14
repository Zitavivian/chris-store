
import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useNavigate,
  useLocation
} from 'react-router-dom';
import './App.css';

import bannerImage from './assets/images/banners/Elegance in Every Detail.png';
import { getProducts } from './data/api';
import { LoginPage, RegisterPage } from './AuthPages';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const API_URL = `${API_BASE_URL}/products`;
const ORDER_API = `${API_BASE_URL}/orders`;

const nigerianStates = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi',
  'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta',
  'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Gombe', 'Imo',
  'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi',
  'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger',
  'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
  'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
  'Federal Capital Territory (FCT)'
];

const orderStatuses = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
];

const emptyProductForm = {
  name: '',
  description: '',
  price: '',
  category: 'handbag',
  image: '',
  stock: 10
};

function Navbar({ cartCount, user, onLogout }) {
  return (
    <header className="cs-header">
      <div className="cs-topbar">
        Complimentary delivery on selected orders
      </div>

      <nav className="cs-navbar">
        <Link to="/" className="cs-logo">
          CHRIS<span>-STORE</span>
        </Link>

        <div className="cs-navlinks">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/handbags">Handbags</NavLink>
          <NavLink to="/shoes">Shoes</NavLink>
        </div>

        <div className="cs-nav-actions">
          {user ? (
            <>
              {user.role === 'admin' ? (
                <Link to="/admin" className="cs-account">
                  Admin Dashboard
                </Link>
              ) : (
                <Link to="/my-orders" className="cs-account">
                  My Orders
                </Link>
              )}

              <span className="cs-account">Hello, {user.name}</span>

              <button
                type="button"
                onClick={onLogout}
                className="cs-account"
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  font: 'inherit'
                }}
              >
                Log Out
              </button>
            </>
          ) : (
            <Link to="/login" className="cs-account">Account</Link>
          )}

          <Link to="/cart" className="cs-cart">
            Cart <span>{cartCount}</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}

function ProductCard({ product, onAddToCart }) {
  return (
    <article className="cs-product-card">
      <Link to={product.category === 'Handbags' ? '/handbags' : '/shoes'}>
        <img
          src={product.image}
          alt={product.name}
          className="cs-product-image"
        />
      </Link>

      <div className="cs-product-info">
        <h3>{product.name}</h3>
        <p>{product.description}</p>

        <strong>
          {product.price > 0
            ? `₦${product.price.toLocaleString('en-NG')}`
            : 'Price coming soon'}
        </strong>

        <button
          type="button"
          onClick={() => onAddToCart(product)}
          style={{
            display: 'block',
            width: '100%',
            marginTop: '12px',
            padding: '12px',
            border: 'none',
            backgroundColor: 'var(--main-color)',
            color: 'var(--white-color)',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          ADD TO CART
        </button>
      </div>
    </article>
  );
}

function ProductCollection({ title, subtitle, items, onAddToCart }) {
  return (
    <section className="cs-products-section">
      <div className="cs-section-heading">
        <p className="cs-eyebrow">CHRIS-STORE COLLECTION</p>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        <p>{items.length} products available</p>
      </div>

      <div className="cs-products-grid">
        {items.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </section>
  );
}

function ProductStatus({ loading, error }) {
  return (
    <section className="cs-placeholder">
      <p className="cs-eyebrow">CHRIS-STORE</p>
      <h2>
        {loading ? 'Loading our collection...' : 'Unable to load products'}
      </h2>
      {error && <p>{error}</p>}

      {!loading && (
        <button
          type="button"
          className="cs-main-button"
          onClick={() => window.location.reload()}
          style={{ border: 'none', cursor: 'pointer', padding: '12px 20px' }}
        >
          TRY AGAIN
        </button>
      )}
    </section>
  );
}

function Home({ handbags, shoes, onAddToCart }) {
  return (
    <>
      <section
        className="cs-banner"
        style={{
          position: 'relative',
          overflow: 'hidden',
          backgroundImage: `url("${bannerImage}")`,
          backgroundSize: 'contain',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundColor: '#faf8f4',
          minHeight: '480px'
        }}
      >
        <Link
          to="/shop"
          className="cs-main-button"
          style={{
            position: 'absolute',
            bottom: '25px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 2
          }}
        >
          EXPLORE COLLECTION
        </Link>
      </section>

      <section className="cs-categories">
        <div className="cs-section-heading">
          <p className="cs-eyebrow">EXPLORE OUR COLLECTION</p>
          <h2>Shop by Category</h2>
          <p>Find something special for every occasion.</p>
        </div>

        <div className="cs-category-grid">
          <Link to="/handbags" className="cs-category-card cs-handbag-card">
            <div className="cs-category-art">
              <img
                src={handbags[0]?.image}
                alt="Handbag collection"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div className="cs-category-info">
              <div>
                <h3>Designer Handbags</h3>
                <p>Discover your perfect bag.</p>
              </div>
              <span className="cs-category-arrow">→</span>
            </div>
          </Link>

          <Link to="/shoes" className="cs-category-card cs-shoe-card">
            <div className="cs-category-art">
              <img
                src={shoes[0]?.image}
                alt="Shoe collection"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div className="cs-category-info">
              <div>
                <h3>Designer Shoes</h3>
                <p>Step out in elegance.</p>
              </div>
              <span className="cs-category-arrow">→</span>
            </div>
          </Link>
        </div>
      </section>

      <section className="cs-products-section">
        <div className="cs-section-heading">
          <p className="cs-eyebrow">OUR HANDPICKED SELECTION</p>
          <h2>Featured Handbags</h2>
          <p>Explore some of our beautiful handbag collection.</p>
        </div>

        <div className="cs-products-grid">
          {handbags.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>

        <div className="cs-view-all">
          <Link to="/handbags" className="cs-main-button">
            VIEW ALL HANDBAGS
          </Link>
        </div>
      </section>

      <section className="cs-products-section">
        <div className="cs-section-heading">
          <p className="cs-eyebrow">STEP INTO STYLE</p>
          <h2>Featured Shoes</h2>
          <p>Find the perfect pair for your next occasion.</p>
        </div>

        <div className="cs-products-grid">
          {shoes.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>

        <div className="cs-view-all">
          <Link to="/shoes" className="cs-main-button">
            VIEW ALL SHOES
          </Link>
        </div>
      </section>

      <section className="cs-about">
        <p className="cs-eyebrow">THE CHRIS-STORE EXPERIENCE</p>
        <h2>Style that speaks without saying a word.</h2>
        <p>
          At CHRIS-STORE, we bring together carefully selected
          fashion pieces for people who appreciate elegance,
          quality and timeless style.
        </p>
        <Link to="/shop" className="cs-text-link">
          Discover our collection →
        </Link>
      </section>

      <section className="cs-newsletter">
        <h2>A little more style in your inbox.</h2>
        <p>Stay informed about new arrivals and special collections.</p>
        <Link to="/register" className="cs-light-button">
          JOIN CHRIS-STORE
        </Link>
      </section>
    </>
  );
}

const adminInputStyle = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px',
  marginTop: '7px',
  border: '1px solid var(--border-color)',
  borderRadius: '5px',
  backgroundColor: 'var(--white-color)',
  fontFamily: 'inherit',
  fontSize: '15px'
};

const adminActionButtonStyle = {
  flex: '1',
  padding: '10px',
  border: 'none',
  backgroundColor: 'var(--main-color)',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 'bold'
};

// ADMIN DASHBOARD
function AdminDashboard({
  user,
  products,
  onRefresh,
  orders,
  onRefreshOrders
}) {
  const [formData, setFormData] = useState(emptyProductForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [updatingOrder, setUpdatingOrder] = useState(null);

  if (!user || user.role !== 'admin') {
    return (
      <section className="cs-placeholder">
        <p className="cs-eyebrow">CHRIS-STORE</p>
        <h1>Access Denied</h1>
        <p>You do not have permission to access the Admin Dashboard.</p>
        <Link to="/" className="cs-main-button">BACK TO HOME</Link>
      </section>
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setFormData(emptyProductForm);
    setEditingId(null);
  }

  function editProduct(product) {
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      category: product.category === 'Handbags' ? 'handbag' : 'shoe',
      image: product.image || '',
      stock: product.stock ?? 0
    });

    setEditingId(product.id);
    setMessage('');
    setError('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');

    const token = localStorage.getItem('chris-store-token');

    if (!token) {
      setError('Please log in again to continue.');
      return;
    }

    const productData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      category: formData.category,
      image: formData.image.trim(),
      stock: Number(formData.stock)
    };

    if (
      !productData.name ||
      !Number.isFinite(productData.price) ||
      productData.price < 0 ||
      !Number.isInteger(productData.stock) ||
      productData.stock < 0
    ) {
      setError('Enter a valid product name, price and stock quantity.');
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(productData)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to save product.');
      }

      setMessage(
        editingId
          ? 'Product updated successfully!'
          : 'Product added successfully!'
      );

      resetForm();
      await onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setMessage('');
    setError('');

    const token = localStorage.getItem('chris-store-token');

    try {
      const response = await fetch(`${API_URL}/${product.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to delete product.');
      }

      if (editingId === product.id) resetForm();

      setMessage('Product deleted successfully!');
      await onRefresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateOrderStatus(orderId, status) {
    const token = localStorage.getItem('chris-store-token');

    setOrderError('');
    setUpdatingOrder(orderId);

    try {
      const response = await fetch(`${ORDER_API}/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to update order status.');
      }

      await onRefreshOrders();
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setUpdatingOrder(null);
    }
  }

  const totalHandbags = products.filter(
    (product) => product.category === 'Handbags'
  ).length;

  const totalShoes = products.filter(
    (product) => product.category === 'Shoes'
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.status === 'pending'
  ).length;

  const totalSales = orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((total, order) => total + Number(order.total), 0);

  return (
    <section
      style={{
        maxWidth: '1200px',
        margin: '45px auto',
        padding: '20px',
        minHeight: '500px'
      }}
    >
      <div className="cs-section-heading">
        <p className="cs-eyebrow">CHRIS-STORE OWNER AREA</p>
        <h1>Admin Dashboard</h1>
        <p>Welcome, {user.name}. Manage your store here.</p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '15px',
          margin: '30px 0'
        }}
      >
        {[
          { title: 'Total Products', value: products.length },
          { title: 'Handbags', value: totalHandbags },
          { title: 'Shoes', value: totalShoes },
          { title: 'Total Orders', value: orders.length },
          { title: 'Pending Orders', value: pendingOrders },
          {
            title: 'Recorded Sales',
            value: `₦${totalSales.toLocaleString('en-NG')}`
          }
        ].map((item) => (
          <div
            key={item.title}
            style={{
              padding: '22px',
              backgroundColor: 'var(--background-color)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              textAlign: 'center'
            }}
          >
            <p>{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}
      </div>

      {/* ORDER MANAGEMENT */}
      <div
        style={{
          margin: '45px 0',
          padding: '25px',
          backgroundColor: 'var(--background-color)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div>
            <p className="cs-eyebrow">CUSTOMER PURCHASES</p>
            <h2>Manage Customer Orders</h2>
            <p>{orders.length} order(s) received.</p>
          </div>

          <button
            type="button"
            onClick={onRefreshOrders}
            className="cs-main-button"
            style={{
              border: 'none',
              padding: '12px 18px',
              cursor: 'pointer'
            }}
          >
            REFRESH ORDERS
          </button>
        </div>

        {orderError && (
          <p style={{ color: 'red', fontWeight: 'bold' }}>
            {orderError}
          </p>
        )}

        {orders.length === 0 ? (
          <p style={{ padding: '25px 0' }}>
            No customer orders have been received yet.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '20px', marginTop: '25px' }}>
            {orders.map((order) => (
              <article
                key={order.id}
                style={{
                  padding: '20px',
                  backgroundColor: 'var(--white-color)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}
                >
                  <div>
                    <h3>Order #{order.id}</h3>
                    <p>
                      {order.created_at
                        ? new Date(order.created_at).toLocaleString('en-NG')
                        : ''}
                    </p>
                  </div>

                  <strong style={{ fontSize: '18px' }}>
                    ₦{Number(order.total).toLocaleString('en-NG')}
                  </strong>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '12px',
                    margin: '15px 0'
                  }}
                >
                  <div>
                    <strong>Customer</strong>
                    <p>{order.customer_name}</p>
                  </div>

                  <div>
                    <strong>Email</strong>
                    <p>{order.customer_email}</p>
                  </div>

                  <div>
                    <strong>Phone</strong>
                    <p>{order.phone}</p>
                  </div>

                  <div>
                    <strong>Delivery Address</strong>
                    <p>{order.address}, {order.state}</p>
                  </div>
                </div>

                <div style={{ marginTop: '15px' }}>
                  <strong>Products Ordered</strong>

                  {order.items?.map((item) => (
                    <div
                      key={`${order.id}-${item.product_id}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                        padding: '10px 0',
                        borderBottom: '1px solid var(--border-color)'
                      }}
                    >
                      <span>
                        {item.product_name} × {item.quantity}
                      </span>
                      <strong>
                        ₦{Number(item.line_total).toLocaleString('en-NG')}
                      </strong>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                    marginTop: '20px'
                  }}
                >
                  <label>
                    Order Status:
                    <select
                      value={order.status}
                      disabled={updatingOrder === order.id}
                      onChange={(event) =>
                        updateOrderStatus(order.id, event.target.value)
                      }
                      style={{
                        ...adminInputStyle,
                        minWidth: '180px'
                      }}
                    >
                      {orderStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </label>

                  {updatingOrder === order.id && (
                    <span>Updating order...</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* ADD OR EDIT PRODUCTS */}
      <div
        style={{
          maxWidth: '750px',
          margin: '35px auto',
          padding: '25px',
          backgroundColor: 'var(--background-color)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px'
        }}
      >
        <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>

        {message && (
          <p style={{ color: 'green', fontWeight: 'bold' }}>{message}</p>
        )}

        {error && (
          <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '15px' }}>
          <label>
            Product Name
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              style={adminInputStyle}
              placeholder="Enter product name"
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              style={adminInputStyle}
              placeholder="Enter product description"
            />
          </label>

          <label>
            Price (₦)
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              style={adminInputStyle}
              placeholder="Enter price"
            />
          </label>

          <label>
            Category
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              style={adminInputStyle}
            >
              <option value="handbag">Handbag</option>
              <option value="shoe">Shoe</option>
            </select>
          </label>

          <label>
            Product Image URL or Image Path
            <input
              type="text"
              name="image"
              value={formData.image}
              onChange={handleChange}
              style={adminInputStyle}
              placeholder="Paste image URL or public image path"
            />
          </label>

          <label>
            Stock Quantity
            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              min="0"
              step="1"
              required
              style={adminInputStyle}
            />
          </label>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="submit"
              className="cs-main-button"
              disabled={saving}
              style={{
                border: 'none',
                padding: '13px 22px',
                cursor: saving ? 'wait' : 'pointer'
              }}
            >
              {saving
                ? 'SAVING...'
                : editingId
                  ? 'UPDATE PRODUCT'
                  : 'ADD PRODUCT'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                style={{
                  padding: '13px 22px',
                  cursor: 'pointer',
                  border: '1px solid var(--border-color)',
                  background: 'white'
                }}
              >
                CANCEL EDIT
              </button>
            )}
          </div>
        </form>
      </div>

      {/* EXISTING PRODUCT MANAGEMENT */}
      <div style={{ marginTop: '50px' }}>
        <h2>Manage Store Products</h2>
        <p>{products.length} products currently in your database.</p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
            marginTop: '25px'
          }}
        >
          {products.map((product) => (
            <article
              key={product.id}
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '12px',
                backgroundColor: 'var(--white-color)'
              }}
            >
              <img
                src={product.image}
                alt={product.name}
                style={{
                  width: '100%',
                  height: '190px',
                  objectFit: 'cover',
                  borderRadius: '5px'
                }}
              />

              <h3>{product.name}</h3>
              <p>{product.category}</p>
              <p>₦{Number(product.price).toLocaleString('en-NG')}</p>
              <p>Stock: {product.stock}</p>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => editProduct(product)}
                  style={adminActionButtonStyle}
                >
                  EDIT
                </button>

                <button
                  type="button"
                  onClick={() => deleteProduct(product)}
                  style={{
                    ...adminActionButtonStyle,
                    backgroundColor: '#8b2929'
                  }}
                >
                  DELETE
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// CUSTOMER ORDER HISTORY
function MyOrdersPage({ user }) {
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadMyOrders() {
      const token = localStorage.getItem('chris-store-token');

      if (!token) {
        setError('Please log in to view your orders.');
        setLoadingOrders(false);
        return;
      }

      try {
        const response = await fetch(`${ORDER_API}/my-orders`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Unable to load your orders.');
        }

        setOrders(result.orders || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingOrders(false);
      }
    }

    loadMyOrders();
  }, []);

  if (!user) {
    return (
      <section className="cs-placeholder">
        <p className="cs-eyebrow">CHRIS-STORE</p>
        <h1>Please Log In</h1>
        <p>Log in to view your previous purchases.</p>
        <Link to="/login" className="cs-main-button">LOGIN</Link>
      </section>
    );
  }

  return (
    <section
      style={{
        maxWidth: '1100px',
        margin: '50px auto',
        padding: '20px',
        minHeight: '450px'
      }}
    >
      <p className="cs-eyebrow">YOUR CHRIS-STORE ACCOUNT</p>
      <h1>My Orders</h1>
      <p>Welcome, {user.name}. Here you can track your purchases.</p>

      {loadingOrders && <p>Loading your orders...</p>}

      {error && (
        <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>
      )}

      {!loadingOrders && !error && orders.length === 0 && (
        <div style={{ textAlign: 'center', padding: '50px 15px' }}>
          <h2>You haven't placed any orders yet.</h2>
          <p>Your purchases will appear here.</p>
          <Link to="/shop" className="cs-main-button">
            START SHOPPING
          </Link>
        </div>
      )}

      {!loadingOrders && orders.length > 0 && (
        <div style={{ display: 'grid', gap: '22px', marginTop: '30px' }}>
          {orders.map((order) => (
            <article
              key={order.order_id}
              style={{
                padding: '22px',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                backgroundColor: 'var(--background-color)'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div>
                  <h2>Order #{order.order_id}</h2>
                  <p>
                    {order.created_at
                      ? new Date(order.created_at).toLocaleString('en-NG')
                      : ''}
                  </p>
                </div>

                <div>
                  <strong>
                    ₦{Number(order.total).toLocaleString('en-NG')}
                  </strong>
                  <p style={{ textTransform: 'capitalize' }}>
                    Status: {order.status}
                  </p>
                </div>
              </div>

              <div style={{ marginTop: '18px' }}>
                <h3>Items Ordered</h3>

                {order.items.map((item, index) => (
                  <div
                    key={`${order.order_id}-${item.product_id}-${index}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '10px',
                      padding: '10px 0',
                      borderBottom: '1px solid var(--border-color)'
                    }}
                  >
                    <span>{item.product_name} × {item.quantity}</span>
                    <strong>
                      ₦{Number(item.line_total).toLocaleString('en-NG')}
                    </strong>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '18px' }}>
                <strong>Delivery Details</strong>
                <p>{order.address}, {order.state}</p>
                <p>{order.phone}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function CartPage({ cart, onUpdateQuantity, onRemove }) {
  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const allPricesAvailable = cart.every(
    (item) => item.product.price > 0
  );

  const subtotal = cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  return (
    <section
      style={{
        maxWidth: '1100px',
        margin: '50px auto',
        padding: '20px',
        minHeight: '400px'
      }}
    >
      <p className="cs-eyebrow">CHRIS-STORE</p>
      <h1>Shopping Cart</h1>

      {cart.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 15px' }}>
          <h2>Your cart is empty.</h2>
          <p>Discover something beautiful from our collections.</p>
          <Link to="/shop" className="cs-main-button">CONTINUE SHOPPING</Link>
        </div>
      ) : (
        <>
          <p>{totalItems} item(s) in your cart</p>

          <div style={{ display: 'grid', gap: '20px', marginTop: '25px' }}>
            {cart.map((item) => (
              <div
                key={item.product.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '20px',
                  padding: '15px',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px'
                }}
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  style={{
                    width: '110px',
                    height: '110px',
                    objectFit: 'cover',
                    borderRadius: '5px'
                  }}
                />

                <div style={{ flex: '1', minWidth: '150px' }}>
                  <h3>{item.product.name}</h3>
                  <p>{item.product.category}</p>
                  <strong>
                    {item.product.price > 0
                      ? `₦${item.product.price.toLocaleString('en-NG')}`
                      : 'Price coming soon'}
                  </strong>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                    aria-label={`Decrease quantity of ${item.product.name}`}
                  >
                    −
                  </button>

                  <strong>{item.quantity}</strong>

                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                    aria-label={`Increase quantity of ${item.product.name}`}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onRemove(item.product.id)}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: 'var(--main-color)',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: '30px',
              padding: '20px',
              backgroundColor: 'var(--background-color)',
              textAlign: 'right'
            }}
          >
            <h2>
              Subtotal:{' '}
              {allPricesAvailable
                ? `₦${subtotal.toLocaleString('en-NG')}`
                : 'Awaiting product prices'}
            </h2>

            <p>Delivery charges will be calculated separately.</p>

            <Link
              to="/checkout"
              aria-disabled={!allPricesAvailable}
              onClick={(event) => {
                if (!allPricesAvailable) event.preventDefault();
              }}
              className="cs-main-button"
              style={{
                display: 'inline-block',
                padding: '14px 25px',
                backgroundColor: allPricesAvailable
                  ? 'var(--main-color)'
                  : 'var(--light-text)',
                color: 'white',
                textDecoration: 'none',
                pointerEvents: allPricesAvailable ? 'auto' : 'none'
              }}
            >
              PROCEED TO CHECKOUT
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

function CheckoutPage({ cart, onOrderPlaced }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  const subtotal = cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const token = localStorage.getItem('chris-store-token');

    if (!token) {
      setError('Please log in before placing your order.');
      return;
    }

    if (cart.some((item) => !item.product.price || item.product.price <= 0)) {
      setError('One or more products do not have a valid price.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(ORDER_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          customer_name: formData.fullName,
          customer_email: formData.email,
          phone: formData.phone,
          address: `${formData.address}, ${formData.city}`,
          state: formData.state,
          items: cart.map((item) => ({
            product_id: item.product.id,
            quantity: item.quantity
          }))
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to place your order.');
      }

      setSuccess(result);
      onOrderPlaced();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (cart.length === 0 && !success) {
    return (
      <section className="cs-placeholder">
        <p className="cs-eyebrow">CHRIS-STORE</p>
        <h1>Your cart is empty</h1>
        <p>Add products to your cart before proceeding to checkout.</p>
        <Link to="/shop" className="cs-main-button">CONTINUE SHOPPING</Link>
      </section>
    );
  }

  if (success) {
    return (
      <section className="cs-placeholder">
        <p className="cs-eyebrow">CHRIS-STORE</p>
        <h1>ORDER PLACED SUCCESSFULLY!</h1>
        <p>Thank you for shopping with CHRIS-STORE.</p>
        <h2>Order Number: {success.order_id}</h2>
        <h2>Total: ₦{Number(success.total).toLocaleString('en-NG')}</h2>
        <p>Your order has been saved successfully.</p>

        <button
          type="button"
          className="cs-main-button"
          onClick={() => navigate('/shop')}
          style={{ border: 'none', cursor: 'pointer', padding: '14px 25px' }}
        >
          CONTINUE SHOPPING
        </button>
      </section>
    );
  }

  return (
    <section
      style={{
        maxWidth: '1100px',
        margin: '50px auto',
        padding: '20px',
        minHeight: '500px'
      }}
    >
      <p className="cs-eyebrow">CHRIS-STORE</p>
      <h1>Checkout</h1>
      <p>Please provide your delivery information.</p>

      {error && (
        <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '35px',
          marginTop: '30px'
        }}
      >
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
          <h2>Delivery Information</h2>

          <label>
            Full Name
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter full name"
              required
              style={checkoutInputStyle}
            />
          </label>

          <label>
            Email Address
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email address"
              required
              style={checkoutInputStyle}
            />
          </label>

          <label>
            Phone Number
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
              required
              style={checkoutInputStyle}
            />
          </label>

          <label>
            Delivery Address
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter your delivery address"
              rows="4"
              required
              style={checkoutInputStyle}
            />
          </label>

          <label>
            City
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Enter city"
              required
              style={checkoutInputStyle}
            />
          </label>

          <label>
            State
            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
              required
              style={checkoutInputStyle}
            >
              <option value="">Select your state</option>
              {nigerianStates.map((state) => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="cs-main-button"
            disabled={loading}
            style={{
              border: 'none',
              padding: '15px',
              cursor: loading ? 'wait' : 'pointer',
              width: '100%'
            }}
          >
            {loading ? 'PLACING ORDER...' : 'PLACE ORDER'}
          </button>
        </form>

        <aside
          style={{
            padding: '25px',
            backgroundColor: 'var(--background-color)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            height: 'fit-content'
          }}
        >
          <h2>Your Order</h2>

          {cart.map((item) => (
            <div
              key={item.product.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '15px',
                padding: '12px 0',
                borderBottom: '1px solid var(--border-color)'
              }}
            >
              <div>
                <strong>{item.product.name}</strong>
                <p>Quantity: {item.quantity}</p>
              </div>

              <strong>
                ₦{(item.product.price * item.quantity).toLocaleString('en-NG')}
              </strong>
            </div>
          ))}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '20px'
            }}
          >
            <strong>Total</strong>
            <strong>₦{subtotal.toLocaleString('en-NG')}</strong>
          </div>

          <p style={{ marginTop: '20px', fontSize: '14px' }}>
            Delivery charges will be confirmed separately.
          </p>
        </aside>
      </div>
    </section>
  );
}

const checkoutInputStyle = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px',
  marginTop: '7px',
  border: '1px solid var(--border-color)',
  borderRadius: '5px',
  backgroundColor: 'var(--white-color)',
  fontFamily: 'inherit',
  fontSize: '15px'
};

function PlaceholderPage({ title }) {
  return (
    <section className="cs-placeholder">
      <p className="cs-eyebrow">CHRIS-STORE</p>
      <h1>{title}</h1>
      <p>This page is being prepared.</p>
      <Link to="/" className="cs-main-button">BACK TO HOME</Link>
    </section>
  );
}

function Footer() {
  return (
    <footer className="cs-footer">
      <div className="cs-footer-brand">
        <Link to="/" className="cs-logo">
          CHRIS<span>-STORE</span>
        </Link>
        <p>Elegance in every detail.</p>
      </div>

      <div className="cs-footer-links">
        <Link to="/shop">Shop</Link>
        <Link to="/handbags">Handbags</Link>
        <Link to="/shoes">Shoes</Link>
        <Link to="/login">My Account</Link>
        <Link to="/my-orders">My Orders</Link>
      </div>

      <p className="cs-copyright">
        © {new Date().getFullYear()} CHRIS-STORE. All rights reserved.
      </p>
    </footer>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('chris-store-cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('chris-store-user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function refreshProducts() {
    const databaseProducts = await getProducts();
    setProducts(databaseProducts);
  }

  async function refreshOrders() {
    const token = localStorage.getItem('chris-store-token');

    if (!token) {
      setOrders([]);
      return;
    }

    const response = await fetch(ORDER_API, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Unable to load customer orders.');
    }

    // Accept the backend's { orders: [...] } response.
    // Also support an array response if the API format changes.
    const receivedOrders = Array.isArray(result)
      ? result
      : result.orders || [];

    // The Admin Dashboard uses order.id.
    // The database API returns order_id, so we map it here.
    setOrders(
      receivedOrders.map((order) => ({
        ...order,
        id: order.id ?? order.order_id
      }))
    );
  }

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError('');
        await refreshProducts();
      } catch (err) {
        console.error('Product loading failed:', err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('chris-store-user');
      setUser(savedUser ? JSON.parse(savedUser) : null);
    } catch {
      setUser(null);
    }
  }, [location.pathname]);

  useEffect(() => {
    localStorage.setItem('chris-store-cart', JSON.stringify(cart));
  }, [cart]);

  // Load orders when an administrator opens the dashboard.
  useEffect(() => {
    if (location.pathname === '/admin' && user?.role === 'admin') {
      refreshOrders().catch((err) => {
        console.error('Order loading failed:', err.message);
      });
    }
  }, [location.pathname, user]);

  function handleLogout() {
    localStorage.removeItem('chris-store-token');
    localStorage.removeItem('chris-store-user');
    setUser(null);
    setOrders([]);
    navigate('/');
  }

  function addToCart(product) {
    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.product.id === product.id
      );

      if (existingItem) {
        return currentCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentCart, { product, quantity: 1 }];
    });
  }

  function updateQuantity(productId, newQuantity) {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, newQuantity) }
          : item
      )
    );
  }

  function removeFromCart(productId) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.product.id !== productId)
    );
  }

  const handbags = products.filter(
    (product) => product.category === 'Handbags'
  );

  const shoes = products.filter(
    (product) => product.category === 'Shoes'
  );

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <>
      <Navbar
        cartCount={cartCount}
        user={user}
        onLogout={handleLogout}
      />

      <main>
        {loading ? (
          <ProductStatus loading={true} />
        ) : error ? (
          <ProductStatus error={error} />
        ) : (
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  handbags={handbags}
                  shoes={shoes}
                  onAddToCart={addToCart}
                />
              }
            />

            <Route
              path="/shop"
              element={
                <ProductCollection
                  title="Our Complete Collection"
                  subtitle="Explore handbags and shoes selected for your style."
                  items={products}
                  onAddToCart={addToCart}
                />
              }
            />

            <Route
              path="/handbags"
              element={
                <ProductCollection
                  title="Designer Handbags"
                  subtitle="Discover elegant handbags for every occasion."
                  items={handbags}
                  onAddToCart={addToCart}
                />
              }
            />

            <Route
              path="/shoes"
              element={
                <ProductCollection
                  title="Designer Shoes"
                  subtitle="Find your perfect pair and step out in style."
                  items={shoes}
                  onAddToCart={addToCart}
                />
              }
            />

            <Route
              path="/cart"
              element={
                <CartPage
                  cart={cart}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                />
              }
            />

            <Route
              path="/checkout"
              element={
                <CheckoutPage
                  cart={cart}
                  onOrderPlaced={() => setCart([])}
                />
              }
            />

            <Route
              path="/admin"
              element={
                <AdminDashboard
                  user={user}
                  products={products}
                  onRefresh={refreshProducts}
                  orders={orders}
                  onRefreshOrders={refreshOrders}
                />
              }
            />

            <Route
              path="/my-orders"
              element={<MyOrdersPage user={user} />}
            />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="*"
              element={<PlaceholderPage title="Page Not Found" />}
            />
          </Routes>
        )}
      </main>

      <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
