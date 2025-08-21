// Utility functions for order/cart calculations and formatting

export function computeCartTotals(cart) {
  const safeCart = Array.isArray(cart) ? cart : [];
  let itemCount = 0;
  let totalValue = 0;
  safeCart.forEach(p => {
    const qty = Number(p.cantidad || 1) || 0;
    const price = Number(p.precio || 0) || 0;
    itemCount += qty;
    totalValue += price * qty;
  });
  return { itemCount, totalValue };
}

export function mapCartProducts(cart) {
  return (Array.isArray(cart) ? cart : []).map(p => ({
    id: p.id,
    nombre: p.nombre,
    cantidad: p.cantidad || 1,
    precio: p.precio || 0,
  }));
}

// Currency formatter with Intl fallback (memoized)
let cachedFormatter;
export function formatCurrency(value, currency = 'BOB', locale = 'es-BO') {
  try {
    if (!cachedFormatter || cachedFormatter.currency !== currency || cachedFormatter.locale !== locale) {
      cachedFormatter = new Intl.NumberFormat(locale, {
        style: 'currency', currency, minimumFractionDigits: 2,
      });
      cachedFormatter.currency = currency;
      cachedFormatter.locale = locale;
    }
    return cachedFormatter.format(Number(value) || 0);
  } catch (e) {
    const num = (Number(value) || 0).toFixed(2);
    // Bolivianos fallback (Bs.)
    return `Bs. ${num}`;
  }
}

export function deriveTotalsFromPedido(pedido) {
  if (!pedido || typeof pedido !== 'object') return null;
  if (typeof pedido.total === 'number' && typeof pedido.totalPrendas === 'number') return null;
  const productos = Array.isArray(pedido.productos) ? pedido.productos : [];
  if (!productos.length) return { total: 0, totalPrendas: pedido.cantidad || 0 };
  let total = 0;
  let prendas = 0;
  productos.forEach(p => {
    const qty = Number(p.cantidad || 1) || 0;
    const price = Number(p.precio || 0) || 0;
    prendas += qty;
    total += price * qty;
  });
  return { total, totalPrendas: prendas };
}
