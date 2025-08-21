import { computeCartTotals, mapCartProducts, formatCurrency, deriveTotalsFromPedido } from '../services/orderUtils';

describe('orderUtils', () => {
  test('computeCartTotals sums correctly', () => {
    const { itemCount, totalValue } = computeCartTotals([
      { cantidad: 2, precio: 10 },
      { cantidad: 3, precio: 5 },
    ]);
    expect(itemCount).toBe(5);
    expect(totalValue).toBe(35);
  });

  test('mapCartProducts maps shape', () => {
    const mapped = mapCartProducts([{ id: '1', nombre: 'A', cantidad: 2, precio: 3 }]);
    expect(mapped[0]).toEqual({ id: '1', nombre: 'A', cantidad: 2, precio: 3 });
  });

  test('formatCurrency returns string', () => {
    const formatted = formatCurrency(12.5, 'USD');
    expect(typeof formatted).toBe('string');
  });

  test('deriveTotalsFromPedido when missing', () => {
    const pedido = { productos: [{ cantidad: 2, precio: 10 }], cantidad: 2 };
    const derived = deriveTotalsFromPedido(pedido);
    expect(derived.total).toBe(20);
    expect(derived.totalPrendas).toBe(2);
    const already = deriveTotalsFromPedido({ ...pedido, total: 20, totalPrendas: 2 });
    expect(already).toBeNull();
  });
});
