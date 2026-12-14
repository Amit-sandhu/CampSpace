import { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api.js';
import { MerchProvider, useMerch } from './MerchContext.jsx';
import './merch.css';

const API_CATEGORIES = [
  'home-decoration',
  'mens-shirts',
  'mens-shoes',
  'mobile-accessories',
  'sunglasses',
];
const FILTERS = ['All', ...API_CATEGORIES];

function categoryLabel(value) {
  return (
    {
      'home-decoration': 'Campus & study',
      'mens-shirts': 'Clothing',
      'mens-shoes': 'Clothing',
      'mobile-accessories': 'Accessories',
      sunglasses: 'Accessories',
    }[value] || value
  );
}

function campusCategory(product) {
  return API_CATEGORIES.includes(product.category) ? product.category : null;
}

function StoreContent() {
  const { cart, addToCart, changeQuantity, removeFromCart, clearCart, total } =
    useMerch();
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    address: '',
  });
  const [placingOrder, setPlacingOrder] = useState(false);
  const [notice, setNotice] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let active = true;

    Promise.all(
      API_CATEGORIES.map((category) =>
        fetch(`https://dummyjson.com/products/category/${category}`).then(
          (response) => {
            if (!response.ok) throw new Error(`Could not load ${category}.`);
            return response.json();
          },
        ),
      ),
    )
      .then((responses) => {
        if (!active) return;
        const unique = new Map();
        responses
          .flatMap((data) => data.products || [])
          .forEach((item) => {
            unique.set(item.id, {
              ...item,
              campusCategory: campusCategory(item),
            });
          });
        setProducts([...unique.values()]);
      })
      .catch((err) => active && setError(`${err.message} Please try again.`))
      .finally(() => active && setLoading(false));

    api('/api/merch/orders')
      .then(setOrders)
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const filtered = products.filter(
      (item) =>
        (filter === 'All' || item.campusCategory === filter) &&
        (!needle ||
          `${item.title} ${item.description} ${item.category}`
            .toLowerCase()
            .includes(needle)),
    );

    if (sort === 'price-low') filtered.sort((a, b) => a.price - b.price);
    if (sort === 'price-high') filtered.sort((a, b) => b.price - a.price);
    if (sort === 'name')
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    return filtered;
  }, [products, filter, search, sort]);

  async function placeOrder(event) {
    event.preventDefault();
    if (!cart.length) return;

    setPlacingOrder(true);
    setNotice('');

    try {
      const result = await api('/api/merch/orders', {
        method: 'POST',
        body: {
          ...form,
          items: cart.map(({ id, title, campusCategory, quantity, price }) => ({
            id,
            title,
            category: campusCategory,
            quantity,
            price,
          })),
        },
      });

      setNotice(
        `Order #${result.orderId} placed successfully. Saved in MySQL.`,
      );
      clearCart();
      setCheckout(false);
      setShowCart(false);

      const history = await api('/api/merch/orders');
      setOrders(history);
    } catch (err) {
      setNotice(err.message || 'Could not place order.');
    } finally {
      setPlacingOrder(false);
    }
  }

  return (
    <div className="merch-page">
      <section className="merch-heading">
        <div>
          <span className="merch-eyebrow">CAMPSPACE CAMPUS STORE</span>
          <h1>Campus Merch</h1>
          <p>Useful gear for classes, study sessions and campus life.</p>
        </div>
        <div className="merch-actions">
          <button
            className="merch-button secondary"
            onClick={() => setShowCart((v) => !v)}
          >
            Cart{' '}
            <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </button>
          <button
            className="merch-button"
            onClick={() => {
              setShowCart(true);
              setCheckout(true);
            }}
          >
            Checkout
          </button>
        </div>
      </section>

      <div className="merch-layout">
        <main className="merch-catalog">
          <div className="merch-tools">
            <input
              className="merch-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products or categories..."
              aria-label="Search merch"
            />
            <select
              className="merch-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort products"
            >
              <option value="default">Sort: Featured</option>
              <option value="price-low">Price: Low to high</option>
              <option value="price-high">Price: High to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>

          <div className="merch-filters">
            {FILTERS.map((item) => (
              <button
                key={item}
                className={filter === item ? 'selected' : ''}
                onClick={() => setFilter(item)}
              >
                {item === 'All' ? 'All products' : item.replaceAll('-', ' ')}
              </button>
            ))}
          </div>

          {loading && (
            <div className="merch-state">
              Loading products from DummyJSON...
            </div>
          )}
          {error && <div className="merch-state error">{error}</div>}

          {!loading && !error && (
            <div className="merch-grid">
              {visibleProducts.map((product) => (
                <article className="merch-product" key={product.id}>
                  <div className="merch-image">
                    <img
                      src={product.thumbnail || product.images?.[0]}
                      alt={product.title}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.visibility = 'hidden';
                      }}
                    />
                  </div>
                  <div className="merch-product-copy">
                    <span>{categoryLabel(product.campusCategory)}</span>
                    <h3>{product.title}</h3>
                    <p>{product.description}</p>
                    <div className="merch-product-bottom">
                      <strong>₹{Math.round(product.price * 83)}</strong>
                      <button
                        onClick={() => {
                          addToCart({
                            id: product.id,
                            title: product.title,
                            price: Math.round(product.price * 83),
                            campusCategory: product.campusCategory,
                            thumbnail: product.thumbnail,
                          });
                          setNotice(`${product.title} added to cart.`);
                        }}
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && !error && visibleProducts.length === 0 && (
            <div className="merch-state">
              No matching products in this category from the current API
              response.
            </div>
          )}
        </main>

        {showCart && (
          <aside className="merch-cart">
            <div className="merch-cart-title">
              <h2>Your cart</h2>
              <button
                onClick={() => {
                  setShowCart(false);
                  setCheckout(false);
                }}
              >
                Close
              </button>
            </div>

            {!checkout ? (
              <>
                {cart.length === 0 ? (
                  <p className="merch-muted">Your cart is empty.</p>
                ) : (
                  cart.map((item) => (
                    <div className="merch-cart-item" key={item.id}>
                      <img src={item.thumbnail} alt="" />
                      <div>
                        <strong>{item.title}</strong>
                        <span>₹{item.price.toLocaleString('en-IN')}</span>
                        <div className="merch-quantity">
                          <button
                            onClick={() =>
                              changeQuantity(item.id, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                          >
                            −
                          </button>
                          <b>{item.quantity}</b>
                          <button
                            onClick={() =>
                              changeQuantity(item.id, item.quantity + 1)
                            }
                          >
                            +
                          </button>
                          <button
                            className="remove"
                            onClick={() => removeFromCart(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}

                <div className="merch-total">
                  <span>Total</span>
                  <strong>₹{total.toLocaleString('en-IN')}</strong>
                </div>
                <button
                  className="merch-button full"
                  disabled={!cart.length}
                  onClick={() => setCheckout(true)}
                >
                  Continue to buy
                </button>
              </>
            ) : (
              <form className="merch-checkout" onSubmit={placeOrder}>
                <h3>Delivery details</h3>
                <label>
                  Full name
                  <input
                    required
                    value={form.customerName}
                    onChange={(e) =>
                      setForm({ ...form, customerName: e.target.value })
                    }
                  />
                </label>
                <label>
                  Phone number
                  <input
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                  />
                </label>
                <label>
                  Delivery address
                  <textarea
                    required
                    rows="3"
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                  />
                </label>
                <div className="merch-total">
                  <span>Amount to pay</span>
                  <strong>₹{total.toLocaleString('en-IN')}</strong>
                </div>
                <button className="merch-button full" disabled={placingOrder}>
                  {placingOrder ? 'Saving order...' : 'Place demo order'}
                </button>
                <button
                  type="button"
                  className="merch-back"
                  onClick={() => setCheckout(false)}
                >
                  Back to cart
                </button>
              </form>
            )}
          </aside>
        )}
      </div>

      {notice && (
        <div className="merch-notice" role="status">
          {notice}
        </div>
      )}

      <section className="merch-orders">
        <div>
          <h2>Recent orders</h2>
          <p>Orders placed by your account are stored in MySQL.</p>
        </div>
        {orders.length ? (
          <div className="merch-order-list">
            {orders.map((order) => (
              <article key={order.orderId}>
                <strong>Order #{order.orderId}</strong>
                <span>{new Date(order.createdAt).toLocaleString()}</span>
                <b>₹{Number(order.totalAmount).toLocaleString('en-IN')}</b>
                <em>{order.status}</em>
              </article>
            ))}
          </div>
        ) : (
          <p className="merch-muted">
            No orders yet. Place a demo order to see database persistence here.
          </p>
        )}
      </section>
    </div>
  );
}

export default function MerchPage() {
  return (
    <MerchProvider>
      <StoreContent />
    </MerchProvider>
  );
}
