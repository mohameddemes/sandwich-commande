export const ARTICLE_LABELS = {
  merguez: 'Sandwich Merguez Maison',
  saucisse: 'Sandwich Saucisse Maison',
  chipo: 'Sandwich Saucisse Maison',
  brochette: 'Sandwich Brochette de Poulet',
  steak: 'Sandwich Steak Haché',
  riz: 'Barquette de Riz',
  patates: 'Barquette de Patates',
  pilons: '2 Pilons',
  ailes: '4 Ailes',
  cuisse: '1 Cuisse',
  boisson: 'Boisson',
};

export const ARTICLE_IMAGES = {
  merguez: '/images/merguez.jpg',
  saucisse: '/images/saucisse.jpg',
  chipo: '/images/saucisse.jpg',
  brochette: '/images/brochette.jpg',
  steak: '/images/steak.jpg',
  riz: '/images/riz.jpg',
  patates: '/images/patates.jpg',
  pilons: '/images/pilons.jpg',
  ailes: '/images/ailes.jpg',
  cuisse: '/images/cuisse.jpg',
  boisson: '/images/boisson.jpg',
};

export const SAUCE_LABELS = {
  mayo: 'Mayo',
  ketchup: 'Ketchup',
  algerienne: 'Algérienne',
  barbecue: 'Barbecue',
};

export const SAUCE_IMAGES = {
  mayo: '/images/sauce-mayo.jpg',
  ketchup: '/images/sauce-ketchup.jpg',
  algerienne: '/images/sauce-algerienne.jpg',
  barbecue: '/images/sauce-barbecue.jpg',
};

export const CATEGORY_LABELS = {
  sandwich: 'Sandwichs grillés',
  barquette: 'Barquettes',
  poulet: 'Poulet au choix',
  boisson: 'Boissons',
};

export const ARTICLE_PRICES = {
  merguez: 6,
  saucisse: 6,
  chipo: 6,
  brochette: 6,
  steak: 6,
  riz: 4,
  patates: 4,
  pilons: 3,
  ailes: 3,
  cuisse: 3,
  boisson: 1,
};

export function formatEuro(value) {
  return `${Number(value || 0).toFixed(2).replace('.', ',')} €`;
}

export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
