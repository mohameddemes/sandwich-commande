import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ARTICLES,
  SAUCES,
  createOrder,
  listOrders,
  getOrder,
  updateOrderStatus,
} from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/menu', (_req, res) => {
  res.json({ articles: ARTICLES, sauces: SAUCES });
});

app.get('/api/orders', (req, res) => {
  const { status } = req.query;
  res.json(listOrders(status || undefined));
});

app.post('/api/orders', (req, res) => {
  const rawLines = req.body?.lines;

  if (!Array.isArray(rawLines) || rawLines.length === 0) {
    return res.status(400).json({ error: 'Ajoute au moins un article' });
  }

  const lines = [];

  for (const line of rawLines) {
    const article = ARTICLES.find((a) => a.id === line.item);
    if (!article) {
      return res.status(400).json({ error: 'Article invalide' });
    }

    const qty = Number(line.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return res.status(400).json({ error: 'Quantité invalide' });
    }

    let sauces = Array.isArray(line.sauces) ? line.sauces : [];

    if (article.category === 'sandwich') {
      if (sauces.some((s) => !SAUCES.find((x) => x.id === s))) {
        return res.status(400).json({ error: 'Sauce invalide' });
      }
    } else {
      sauces = [];
    }

    lines.push({
      item: article.id,
      qty,
      sauces: [...sauces].sort(),
      unitPrice: article.price,
    });
  }

  const order = createOrder({ lines });
  res.status(201).json(order);
});

app.post('/api/orders/:id/confirm', (req, res) => {
  const order = getOrder(Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'Commande introuvable' });
  if (order.status !== 'pending') {
    return res.status(400).json({ error: 'Cette commande n’est plus en attente' });
  }
  res.json(updateOrderStatus(order.id, 'confirmed'));
});

app.post('/api/orders/:id/cancel', (req, res) => {
  const order = getOrder(Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'Commande introuvable' });
  if (order.status !== 'pending') {
    return res.status(400).json({ error: 'Cette commande n’est plus en attente' });
  }
  res.json(updateOrderStatus(order.id, 'cancelled'));
});

const distPath = path.join(__dirname, '..', 'dist');
const publicPath = path.join(__dirname, '..', 'public');
app.use(express.static(distPath));
app.use(express.static(publicPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) next();
  });
});

app.listen(PORT, () => {
  console.log(`Serveur prêt sur http://localhost:${PORT}`);
});
