// singlefile-fullstack.js
const express = require('express');
const app = express();
app.use(express.json());

// ----------------- Backend API -----------------
let products = [
  { id: 1, name: 'Laptop', price: 1200 },
  { id: 2, name: 'Smartphone', price: 800 },
  { id: 3, name: 'Headphones', price: 150 }
];

app.get('/api/products', (req, res) => {
  res.json(products);
});

// ----------------- Serve Single-Page React + Redux -----------------
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Fullstack Shopping Cart</title>
  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/redux@4.2.1/dist/redux.js"></script>
  <script src="https://unpkg.com/@reduxjs/toolkit@1.9.5/dist/redux-toolkit.umd.js"></script>
  <script src="https://unpkg.com/react-redux@8.1.1/dist/react-redux.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>
  <style>
    body { font-family: Arial; padding: 20px; }
    button { margin-left: 5px; }
    input { width: 50px; }
  </style>
</head>
<body>
  <div id="root"></div>

  <script type="text/javascript">
    const { useState, useEffect } = React;
    const { Provider, useDispatch, useSelector } = ReactRedux;
    const { configureStore, createSlice } = window.RTK;

    // ----------------- Redux Slice -----------------
    const cartSlice = createSlice({
      name: 'cart',
      initialState: { items: [] },
      reducers: {
        addItem: (state, action) => {
          const existing = state.items.find(i => i.id === action.payload.id);
          if (existing) existing.quantity += 1;
          else state.items.push({ ...action.payload, quantity: 1 });
        },
        removeItem: (state, action) => {
          state.items = state.items.filter(i => i.id !== action.payload);
        },
        updateQuantity: (state, action) => {
          const item = state.items.find(i => i.id === action.payload.id);
          if (item) item.quantity = action.payload.quantity;
        },
        clearCart: (state) => { state.items = []; }
      }
    });

    const store = configureStore({
      reducer: { cart: cartSlice.reducer }
    });

    const { addItem, removeItem, updateQuantity, clearCart } = cartSlice.actions;

    // ----------------- React Components -----------------
    function ProductList() {
      const [products, setProducts] = useState([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState('');
      const dispatch = useDispatch();

      useEffect(() => {
        axios.get('/api/products')
          .then(res => { setProducts(res.data); setLoading(false); })
          .catch(err => { setError('Failed to load'); setLoading(false); });
      }, []);

      if (loading) return <p>Loading products...</p>;
      if (error) return <p>{error}</p>;

      return (
        <div>
          <h2>Products</h2>
          <ul>
            {products.map(p => (
              <li key={p.id}>
                {p.name} - $ {p.price}
                <button onClick={() => dispatch(addItem(p))}>Add to Cart</button>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    function Cart() {
      const items = useSelector(state => state.cart.items);
      const dispatch = useDispatch();
      if (items.length === 0) return <p>Cart is empty</p>;

      return (
        <div>
          <h2>Shopping Cart</h2>
          <ul>
            {items.map(item => (
              <li key={item.id}>
                {item.name} - $ {item.price} x
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => dispatch(updateQuantity({ id: item.id, quantity: Number(e.target.value) }))}
                />
                <button onClick={() => dispatch(removeItem(item.id))}>Remove</button>
              </li>
            ))}
          </ul>
          <p>Total: $ {items.reduce((sum, i) => sum + i.price * i.quantity, 0)}</p>
          <button onClick={() => dispatch(clearCart())}>Clear Cart</button>
        </div>
      );
    }

    function App() {
      return (
        <div>
          <h1>Fullstack Shopping Cart</h1>
          <ProductList />
          <hr />
          <Cart />
        </div>
      );
    }

    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(
      <Provider store={store}>
        <App />
      </Provider>
    );
  </script>
</body>
</html>
  `);
});

// ----------------- Start Server -----------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(\`Server running at http://localhost:\${PORT}\`));
