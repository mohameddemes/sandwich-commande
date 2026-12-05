import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import {
  ARTICLE_IMAGES,
  ARTICLE_LABELS,
  ARTICLE_PRICES,
  SAUCE_IMAGES,
  SAUCE_LABELS,
  formatDateTime,
  formatEuro,
  formatTime,
} from './labels.js';

function OrderLines({ order }) {
  const lines = order.lines?.length
    ? order.lines
    : order.item
      ? [{ item: order.item, qty: 1, sauces: order.sauces || [] }]
      : [];

  const total =
    order.total ??
    lines.reduce(
      (sum, line) =>
        sum + (line.unitPrice ?? ARTICLE_PRICES[line.item] ?? 0) * line.qty,
      0
    );

  return (
    <div className="order-lines">
      {lines.map((line, index) => {
        const label = ARTICLE_LABELS[line.item] || line.item;
        const image = ARTICLE_IMAGES[line.item];
        const unit = line.unitPrice ?? ARTICLE_PRICES[line.item] ?? 0;
        return (
          <div key={`${line.item}-${index}`} className="order-visual">
            {image && <img className="order-photo" src={image} alt={label} />}
            <div className="order-visual-text">
              <p className="order-item">
                <span className="qty-badge">{line.qty}×</span> {label}
              </p>
              <p className="sauces">{formatEuro(unit * line.qty)}</p>
              {line.sauces?.length > 0 ? (
                <div className="sauce-chips">
                  {line.sauces.map((sauceId) => (
                    <span key={sauceId} className="sauce-chip">
                      {SAUCE_IMAGES[sauceId] && (
                        <img src={SAUCE_IMAGES[sauceId]} alt="" />
                      )}
                      {SAUCE_LABELS[sauceId] || sauceId}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
      <div className="order-total">Total {formatEuro(total)}</div>
    </div>
  );
}

function orderAmount(order) {
  if (typeof order.total === 'number') return order.total;
  const lines = order.lines?.length
    ? order.lines
    : order.item
      ? [{ item: order.item, qty: 1, unitPrice: ARTICLE_PRICES[order.item] }]
      : [];
  return lines.reduce(
    (sum, line) =>
      sum + (line.unitPrice ?? ARTICLE_PRICES[line.item] ?? 0) * (line.qty || 0),
    0
  );
}

export default function Cook({ onLeave }) {
  const [tab, setTab] = useState('pending');
  const [pending, setPending] = useState([]);
  const [history, setHistory] = useState([]);
  const [confirmedOrders, setConfirmedOrders] = useState([]);
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelStep, setCancelStep] = useState(1);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try {
      const [p, confirmed, cancelled] = await Promise.all([
        api.getOrders('pending'),
        api.getOrders('confirmed'),
        api.getOrders('cancelled'),
      ]);
      setPending(p.slice().reverse());
      setConfirmedOrders(confirmed);
      setHistory(
        [...confirmed, ...cancelled].sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        )
      );
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 2500);
    return () => clearInterval(id);
  }, [load]);

  async function confirm(order) {
    setBusyId(order.id);
    try {
      await api.confirmOrder(order.id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function openCancel(order) {
    setCancelTarget(order);
    setCancelStep(1);
  }

  function closeCancel() {
    setCancelTarget(null);
    setCancelStep(1);
  }

  async function finalizeCancel() {
    if (!cancelTarget) return;
    setBusyId(cancelTarget.id);
    try {
      await api.cancelOrder(cancelTarget.id);
      closeCancel();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const soldTotal = confirmedOrders.reduce(
    (sum, order) => sum + orderAmount(order),
    0
  );
  const soldCount = confirmedOrders.length;

  return (
    <div className="app-shell">
      <div className="topbar">
        <h1>Cuisine</h1>
        <button className="linkish" type="button" onClick={onLeave}>
          Changer de rôle
        </button>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab ${tab === 'pending' ? 'active' : ''}`}
          onClick={() => setTab('pending')}
        >
          En attente ({pending.length})
        </button>
        <button
          type="button"
          className={`tab ${tab === 'history' ? 'active' : ''}`}
          onClick={() => setTab('history')}
        >
          Historique
        </button>
      </div>

      {error && <div className="error" style={{ marginBottom: 14 }}>{error}</div>}

      <div className="panel">
        {tab === 'pending' ? (
          <div className="order-list">
            {pending.length === 0 && (
              <div className="empty">Aucune commande en attente</div>
            )}
            {pending.map((order) => (
              <article key={order.id} className="order-card">
                <div className="order-head">
                  <div className="order-num">#{order.number}</div>
                  <div className="muted" style={{ color: 'var(--ink-muted)' }}>
                    {formatTime(order.createdAt)}
                  </div>
                </div>
                <OrderLines order={order} />
                <div className="actions">
                  <button
                    type="button"
                    className="btn-ok"
                    disabled={busyId === order.id}
                    onClick={() => confirm(order)}
                  >
                    Donné au client
                  </button>
                  <button
                    type="button"
                    className="btn-cancel"
                    disabled={busyId === order.id}
                    onClick={() => openCancel(order)}
                  >
                    Annuler
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="order-list">
            <div className="sales-banner" title="Total des commandes confirmées">
              <span>Ventes confirmées</span>
              <strong>{formatEuro(soldTotal)}</strong>
              <em>
                {soldCount} commande{soldCount > 1 ? 's' : ''}
              </em>
            </div>
            {history.length === 0 && (
              <div className="empty">Pas encore d’historique</div>
            )}
            {history.map((order) => (
              <article key={order.id} className="order-card">
                <div className="order-head">
                  <div className="order-num">#{order.number}</div>
                  <span className={`badge ${order.status}`}>
                    {order.status === 'confirmed' ? 'Confirmée' : 'Annulée'}
                  </span>
                </div>
                <OrderLines order={order} />
                <div className="history-meta">
                  {formatDateTime(order.updatedAt)}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {cancelTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            {cancelStep === 1 ? (
              <>
                <h3>Annuler la commande #{cancelTarget.number} ?</h3>
                <p>Première vérification. Tu es sûr de vouloir annuler ?</p>
                <div className="modal-actions">
                  <button type="button" className="btn-ghost" onClick={closeCancel}>
                    Non
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => setCancelStep(2)}
                  >
                    Oui, continuer
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>Confirmer l’annulation</h3>
                <p>
                  Deuxième vérification. La commande #{cancelTarget.number} sera
                  retirée de la file d’attente.
                </p>
                <div className="modal-actions">
                  <button type="button" className="btn-ghost" onClick={closeCancel}>
                    Garder
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    disabled={busyId === cancelTarget.id}
                    onClick={finalizeCancel}
                  >
                    Oui, annuler
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
