import React from 'react';
import { useAppContext } from '../context/AppContext';
import type { Product } from '../context/AppContext';
import { PrintSheet, printTable, printTh, printTd } from './PrintBrand';

// ------------------------------------------------------------------
// Printable Inventory List
// Prints every product in the list given (respects the current search /
// category / stock filter on the Inventory page), not just one page.
// ------------------------------------------------------------------

const peso = (n: number) => `₱${(Math.round(n * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

interface Props {
  items: Product[];
  filterLabel: string;
  onDone: () => void;
}

export const InventoryPrintList: React.FC<Props> = ({ items, filterLabel, onDone }) => {
  const { productSuppliers, purchaseOrders } = useAppContext();

  // Unit cost = lowest supplier price on file, else latest PO cost
  const unitCost = (p: Product): number | undefined => {
    const prices = productSuppliers.filter(ps => ps.productId === p.id).map(ps => ps.supplierPrice).filter(n => n > 0);
    if (prices.length) return Math.min(...prices);
    const poLines = purchaseOrders
      .filter(po => po.status !== 'CANCELLED')
      .sort((a, b) => new Date(b.dateOrdered).getTime() - new Date(a.dateOrdered).getTime())
      .flatMap(po => po.items)
      .filter(it => it.productId === p.id && it.costPrice > 0);
    return poLines[0]?.costPrice;
  };

  const rows = [...items].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  const status = (p: Product) => (p.stock <= 0 ? 'OUT OF STOCK' : p.stock <= p.lowStockLevel ? 'LOW STOCK' : 'OK');

  const totalUnits = rows.reduce((s, p) => s + Math.max(0, p.stock), 0);
  const totalRetail = rows.reduce((s, p) => s + Math.max(0, p.stock) * p.price, 0);
  const totalCost = rows.reduce((s, p) => s + Math.max(0, p.stock) * (unitCost(p) || 0), 0);
  const outCount = rows.filter(p => p.stock <= 0).length;
  const lowCount = rows.filter(p => p.stock > 0 && p.stock <= p.lowStockLevel).length;

  return (
    <PrintSheet
      title="INVENTORY LIST"
      lines={[`Filter: ${filterLabel}`, `As of ${new Date().toLocaleString()}`]}
      onDone={onDone}
    >
      <table style={{ ...printTable, marginBottom: '12px' }}>
        <tbody>
          <tr>
            <td style={printTd}><strong>TOTAL ITEMS:</strong> {rows.length}</td>
            <td style={printTd}><strong>TOTAL UNITS ON HAND:</strong> {totalUnits.toLocaleString()}</td>
            <td style={printTd}><strong>LOW STOCK:</strong> {lowCount}</td>
            <td style={printTd}><strong>OUT OF STOCK:</strong> {outCount}</td>
          </tr>
          <tr>
            <td style={printTd} colSpan={2}><strong>STOCK VALUE (RETAIL):</strong> {peso(totalRetail)}</td>
            <td style={printTd} colSpan={2}><strong>STOCK VALUE (COST):</strong> {peso(totalCost)}</td>
          </tr>
        </tbody>
      </table>

      <table style={printTable}>
        <thead>
          <tr>
            <th style={printTh}>#</th>
            <th style={printTh}>BARCODE / ID</th>
            <th style={printTh}>PRODUCT</th>
            <th style={printTh}>CATEGORY</th>
            <th style={{ ...printTh, textAlign: 'right' }}>UNIT COST</th>
            <th style={{ ...printTh, textAlign: 'right' }}>RETAIL PRICE</th>
            <th style={{ ...printTh, textAlign: 'right' }}>STOCK</th>
            <th style={{ ...printTh, textAlign: 'right' }}>REORDER AT</th>
            <th style={printTh}>STATUS</th>
            <th style={{ ...printTh, textAlign: 'right' }}>VALUE (RETAIL)</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td style={{ ...printTd, textAlign: 'center' }} colSpan={10}>No products</td></tr>
          ) : rows.map((p, i) => {
            const cost = unitCost(p);
            const st = status(p);
            return (
              <tr key={p.id}>
                <td style={printTd}>{i + 1}</td>
                <td style={printTd}>{p.barcode || '—'}<div style={{ fontSize: '0.65rem' }}>{p.id}</div></td>
                <td style={{ ...printTd, fontWeight: 700 }}>{p.name}</td>
                <td style={printTd}>{p.category}</td>
                <td style={{ ...printTd, textAlign: 'right' }}>{cost !== undefined ? peso(cost) : '—'}</td>
                <td style={{ ...printTd, textAlign: 'right' }}>{peso(p.price)}</td>
                <td style={{ ...printTd, textAlign: 'right', fontWeight: 800 }}>{p.stock}</td>
                <td style={{ ...printTd, textAlign: 'right' }}>{p.lowStockLevel}</td>
                <td style={{ ...printTd, fontWeight: st === 'OK' ? 400 : 800 }}>{st}</td>
                <td style={{ ...printTd, textAlign: 'right' }}>{peso(Math.max(0, p.stock) * p.price)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '36px', fontSize: '0.8rem' }}>
        <div style={{ width: '40%', borderTop: '1px solid #000', paddingTop: '4px', textAlign: 'center' }}>Prepared by</div>
        <div style={{ width: '40%', borderTop: '1px solid #000', paddingTop: '4px', textAlign: 'center' }}>Checked / Verified by</div>
      </div>
    </PrintSheet>
  );
};
