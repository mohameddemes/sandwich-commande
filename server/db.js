import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'db.json');

export const ARTICLES = [
  {
    id: 'merguez',
    label: 'Sandwich Merguez Maison',
    category: 'sandwich',
    image: '/images/merguez.jpg',
    price: 6,
  },
  {
    id: 'saucisse',
    label: 'Sandwich Saucisse Maison',
    category: 'sandwich',
    image: '/images/saucisse.jpg',
    price: 6,
  },
  {
    id: 'brochette',
    label: 'Sandwich Brochette de Poulet',
    category: 'sandwich',
    image: '/images/brochette.jpg',
    price: 6,
  },
  {
    id: 'steak',
    label: 'Sandwich Steak Haché',
    category: 'sandwich',
    image: '/images/steak.jpg',
    price: 6,
  },
  {
    id: 'riz',
    label: 'Barquette de Riz',
    category: 'barquette',
    image: '/images/riz.jpg',
    price: 4,
  },
  {
    id: 'patates',
    label: 'Barquette de Patates',
    category: 'barquette',
    image: '/images/patates.jpg',
    price: 4,
  },
  {
    id: 'pilons',
    label: '2 Pilons',
    category: 'poulet',
    image: '/images/pilons.jpg',
    price: 3,
  },
  {
    id: 'ailes',
    label: '4 Ailes',
    category: 'poulet',
    image: '/images/ailes.jpg',
    price: 3,
  },
  {
    id: 'cuisse',
    label: '1 Cuisse',
    category: 'poulet',
    image: '/images/cuisse.jpg',
    price: 3,
  },
  {
    id: 'boisson',
    label: 'Boisson',
    category: 'boisson',
    image: '/images/boisson.jpg',
    price: 1,
  },
];

export const SAUCES = [
  { id: 'mayo', label: 'Mayo', image: '/images/sauce-mayo.jpg' },
  { id: 'ketchup', label: 'Ketchup', image: '/images/sauce-ketchup.jpg' },
  { id: 'algerienne', label: 'Algérienne', image: '/images/sauce-algerienne.jpg' },
  { id: 'barbecue', label: 'Barbecue', image: '/images/sauce-barbecue.jpg' },
];

function ensureDb() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify({ nextNumber: 1, orders: [] }, null, 2));
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
}

function writeDb(data) {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function withPricing(order) {
  const lines = (order.lines || []).map((line) => {
    const article = ARTICLES.find((a) => a.id === line.item);
    const unitPrice = line.unitPrice ?? article?.price ?? 0;
    return {
      ...line,
      unitPrice,
      lineTotal: unitPrice * (line.qty || 0),
    };
  });
  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  return { ...order, lines, total };
}

export function normalizeOrder(order) {
  if (order.lines?.length) return withPricing(order);
  // Anciennes commandes (1 article)
  if (order.item) {
    return withPricing({
      ...order,
      lines: [
        {
          item: order.item,
          qty: 1,
          sauces: order.sauces || [],
        },
      ],
    });
  }
  return withPricing({ ...order, lines: [] });
}

export function createOrder({ lines }) {
  const db = readDb();
  const now = new Date().toISOString();
  const pricedLines = lines.map((line) => {
    const article = ARTICLES.find((a) => a.id === line.item);
    const unitPrice = article?.price ?? 0;
    return {
      ...line,
      unitPrice,
      lineTotal: unitPrice * line.qty,
    };
  });
  const total = pricedLines.reduce((sum, line) => sum + line.lineTotal, 0);
  const order = {
    id: Date.now(),
    number: db.nextNumber,
    lines: pricedLines,
    total,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };
  db.nextNumber += 1;
  db.orders.push(order);
  writeDb(db);
  return order;
}

export function getOrder(id) {
  const db = readDb();
  const order = db.orders.find((o) => o.id === Number(id));
  return order ? normalizeOrder(order) : null;
}

export function listOrders(status) {
  const db = readDb();
  let orders = db.orders.slice();
  if (status) {
    orders = orders.filter((o) => o.status === status);
  }
  return orders
    .map(normalizeOrder)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function updateOrderStatus(id, status) {
  const db = readDb();
  const order = db.orders.find((o) => o.id === Number(id));
  if (!order) return null;
  order.status = status;
  order.updatedAt = new Date().toISOString();
  writeDb(db);
  return normalizeOrder(order);
}
