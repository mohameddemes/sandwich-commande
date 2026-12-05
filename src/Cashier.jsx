import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { CATEGORY_LABELS, SAUCE_LABELS, formatEuro } from './labels.js';

function saucesKey(sauces) {
  return [...(sauces || [])].sort().join(',');
}

function lineKey(itemId, sauces = []) {
  return `${itemId}|${saucesKey(sauces)}`;
}

export default function Cashier({ onLeave }) {
  const [articles, setArticles] = useState([]);
  const [sauces, setSauces] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedSauces, setSelectedSauces] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getMenu()
      .then((menu) => {
        setArticles(menu.articles);
        setSauces(menu.sauces);
      })
      .catch((err) => setError(err.message));
  }, []);

  const sandwiches = useMemo(
    () => articles.filter((a) => a.category === 'sandwich'),
    [articles]
  );
  const sideGroups = useMemo(() => {
    return ['barquette', 'poulet', 'boisson']
      .map((category) => ({
        category,
        label: CATEGORY_LABELS[category],
        items: articles.filter((a) => a.category === category),
      }))
      .filter((g) => g.items.length > 0);
  }, [articles]);

  function getQty(itemId, sauces = []) {
    const key = lineKey(itemId, sauces);
    return cart.find((line) => line.key === key)?.qty || 0;
  }

  function setLineQty(article, sauces, qty) {
    const key = lineKey(article.id, sauces);
    const sorted = [...sauces].sort();
    setCart((prev) => {
      const without = prev.filter((line) => line.key !== key);
      if (qty <= 0) return without;
      return [
        ...without,
        {
          key,
          item: article.id,
          label: article.label,
          image: article.image,
          category: article.category,
          price: article.price || 0,
          qty,
          sauces: sorted,
        },
      ];
    });
  }

  function bump(article, sauces, delta) {
    const next = Math.min(99, Math.max(0, getQty(article.id, sauces) + delta));
    setLineQty(article, sauces, next);
    setError('');
    setToast(next > 0 ? `${article.label.replace('Sandwich ', '')} ×${next}` : 'Retiré');
  }

  function openSandwich(article) {
    setSelectedId(article.id);
    setSelectedSauces([]);
    setError('');
    setToast('');
  }

  function toggleSauce(id) {
    setSelectedSauces((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function tapSide(article) {
    bump(article, [], 1);
  }

  async function submit() {
    if (cart.length === 0) return;
    setLoading(true);
    setError('');
    setToast('');
    try {
      const order = await api.createOrder({
        lines: cart.map((line) => ({
          item: line.item,
          qty: line.qty,
          sauces: line.sauces,
        })),
      });
      setToast(`Commande #${order.number} envoyée`);
      setCart([]);
      setSelectedId(null);
      setSelectedSauces([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const totalItems = cart.reduce((sum, line) => sum + line.qty, 0);
  const totalPrice = cart.reduce(
    (sum, line) => sum + (line.price || 0) * line.qty,
    0
  );
  const selected = sandwiches.find((a) => a.id === selectedId) || null;
  const selectedQty = selected ? getQty(selected.id, selectedSauces) : 0;

  return (
    <div className="app-shell cashier-shell">
      <div className="topbar">
        <h1>Caissier</h1>
        <button className="linkish" type="button" onClick={onLeave}>
          Changer
        </button>
      </div>

      <div className="panel cashier-panel">
        <h2 className="section-title">Sandwichs</h2>
        <div className="square-grid">
          {sandwiches.map((article) => {
            const open = selectedId === article.id;
            const totalForItem = cart
              .filter((line) => line.item === article.id)
              .reduce((sum, line) => sum + line.qty, 0);
            return (
              <button
                key={article.id}
                type="button"
                className={`square-card ${open ? 'selected' : ''}`}
                onClick={() => openSandwich(article)}
              >
                <img src={article.image} alt="" />
                <span>{article.label.replace('Sandwich ', '')}</span>
                <span className="price-tag">{formatEuro(article.price)}</span>
                {totalForItem > 0 && <em className="qty-pill">{totalForItem}</em>}
              </button>
            );
          })}
        </div>

        {selected && (
          <div className="sauce-bar">
            <div className="sauce-bar-head">
              <img src={selected.image} alt="" />
              <strong>
                {selected.label.replace('Sandwich ', '')}{' '}
                <span className="price-inline">{formatEuro(selected.price)}</span>
              </strong>
            </div>
            <div className="sauce-bar-grid">
              {sauces.map((sauce) => (
                <button
                  key={sauce.id}
                  type="button"
                  className={`sauce-chip-btn ${selectedSauces.includes(sauce.id) ? 'selected' : ''}`}
                  onClick={() => toggleSauce(sauce.id)}
                >
                  <img src={sauce.image} alt="" />
                  <span>{sauce.label}</span>
                </button>
              ))}
            </div>
            <div className="qty-add-row">
              <button
                type="button"
                className="qty-big"
                disabled={selectedQty <= 0}
                onClick={() => bump(selected, selectedSauces, -1)}
              >
                −
              </button>
              <div className="qty-big-value">{selectedQty}</div>
              <button
                type="button"
                className="qty-big add"
                onClick={() => bump(selected, selectedSauces, 1)}
              >
                +
              </button>
            </div>
            <p className="add-hint center">
              Sauce optionnelle — appuie sur + pour ajouter
            </p>
          </div>
        )}

        {sideGroups.map((group) => (
          <div key={group.category} className="block">
            <h2 className="section-title">{group.label}</h2>
            <p className="add-hint">Appuie pour augmenter</p>
            <div className="square-grid">
              {group.items.map((article) => {
                const qty = getQty(article.id, []);
                return (
                  <button
                    key={article.id}
                    type="button"
                    className={`square-card ${qty > 0 ? 'selected' : ''}`}
                    onClick={() => tapSide(article)}
                  >
                    <img src={article.image} alt="" />
                    <span>{article.label}</span>
                    <span className="price-tag">{formatEuro(article.price)}</span>
                    {qty > 0 && <em className="qty-pill">{qty}</em>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {toast && <div className="toast">{toast}</div>}
        {error && <div className="error">{error}</div>}
      </div>

      <div className="cashier-dock">
        {cart.length > 0 && (
          <div className="dock-cart">
            {cart.map((line) => (
              <div key={line.key} className="dock-line">
                <img src={line.image} alt="" />
                <div className="dock-info">
                  <strong>
                    {line.qty}× {line.label.replace('Sandwich ', '')}
                  </strong>
                  <span>
                    {formatEuro((line.price || 0) * line.qty)}
                    {line.sauces.length > 0
                      ? ` · ${line.sauces.map((s) => SAUCE_LABELS[s] || s).join(', ')}`
                      : ''}
                  </span>
                </div>
                <div className="dock-qty">
                  <button
                    type="button"
                    onClick={() =>
                      bump(
                        {
                          id: line.item,
                          label: line.label,
                          image: line.image,
                          category: line.category,
                          price: line.price,
                        },
                        line.sauces,
                        -1
                      )
                    }
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      bump(
                        {
                          id: line.item,
                          label: line.label,
                          image: line.image,
                          category: line.category,
                          price: line.price,
                        },
                        line.sauces,
                        1
                      )
                    }
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
            <div className="dock-total">
              Total <strong>{formatEuro(totalPrice)}</strong>
            </div>
          </div>
        )}
        <button
          className="primary dock-send"
          type="button"
          disabled={cart.length === 0 || loading}
          onClick={submit}
        >
          {loading
            ? 'Envoi…'
            : totalItems
              ? `Encaisser ${formatEuro(totalPrice)}`
              : 'Panier vide'}
        </button>
      </div>
    </div>
  );
}
