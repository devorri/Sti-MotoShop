import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import type { Product } from '../context/AppContext';
import { Clock, X } from 'lucide-react';

// ------------------------------------------------------------------
// Shown when a customer wants more than what is in stock.
// The missing quantity goes straight to Back Orders with the date the
// customer can expect to get the item.
// ------------------------------------------------------------------

interface Props {
  product: Product;
  shortQty: number;
  /** Units that were already added to the cart (in stock) */
  addedQty: number;
  defaultCustomerName?: string;
  defaultContact?: string;
  memberId?: string;
  onClose: () => void;
}

const labelStyle: React.CSSProperties = { fontSize: '0.68rem', fontWeight: 800, display: 'block', marginBottom: '4px', color: '#334155' };

export const BackOrderShortageModal: React.FC<Props> = ({ product, shortQty, addedQty, defaultCustomerName, defaultContact, memberId, onClose }) => {
  const { addBackOrder, getExpectedRestockDate } = useAppContext();
  const est = getExpectedRestockDate(product.id);
  const [qty, setQty] = useState(String(shortQty));
  const [expectedDate, setExpectedDate] = useState(est.date);
  const [name, setName] = useState(defaultCustomerName || '');
  const [contact, setContact] = useState(defaultContact || '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const q = parseInt(qty, 10);
    if (!q || q <= 0) { alert('ENTER THE QUANTITY TO BACK ORDER.'); return; }
    if (!name.trim()) { alert('ENTER THE CUSTOMER NAME.'); return; }
    if (!contact.trim()) { alert('ENTER A CONTACT NUMBER SO WE CAN NOTIFY THE CUSTOMER.'); return; }
    if (!expectedDate) { alert('SET THE EXPECTED DATE.'); return; }
    setSaving(true);
    try {
      await addBackOrder({
        source: 'CUSTOMER',
        productId: product.id,
        productName: product.name,
        quantity: q,
        customerName: name.trim(),
        customerContact: contact.trim(),
        memberId: memberId || undefined,
        expectedDate,
        status: 'PENDING',
        notes: `POS: customer wanted ${addedQty + q}, only ${addedQty} in stock`
      });
      alert(`BACK ORDER SAVED: ${q} x ${product.name}\nExpected available: ${new Date(expectedDate + 'T00:00:00').toLocaleDateString()}`);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 10000 }} onClick={() => !saving && onClose()}>
      <div className="modal" style={{ maxWidth: '460px', width: '94%' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><Clock size={18} color="#d97706" /> NOT ENOUGH STOCK</h3>
          <button type="button" className="btn" style={{ padding: '4px 8px' }} disabled={saving} onClick={onClose}><X size={16} /></button>
        </div>
        <div className="card" style={{ padding: '10px 12px', margin: '12px 0', backgroundColor: '#fffbeb', border: '1px solid #fde68a', fontSize: '0.8rem', color: '#92400e' }}>
          <strong>{product.name}</strong><br />
          {addedQty > 0
            ? <>{addedQty} unit(s) in stock were added to the cart. The remaining <strong>{shortQty}</strong> will be recorded as a <strong>BACK ORDER</strong>.</>
            : <>This item is out of stock. Record <strong>{shortQty}</strong> unit(s) as a <strong>BACK ORDER</strong>.</>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={labelStyle}>QTY TO BACK ORDER</label>
            <input type="number" min={1} value={qty} onChange={e => setQty(e.target.value)} style={{ margin: 0 }} />
          </div>
          <div>
            <label style={labelStyle}>EXPECTED AVAILABLE ON</label>
            <input type="date" value={expectedDate} onChange={e => setExpectedDate(e.target.value)} style={{ margin: 0 }} />
          </div>
        </div>
        <div style={{ fontSize: '0.68rem', color: '#64748b', margin: '4px 0 10px' }}>Based on: {est.basis}</div>

        <label style={labelStyle}>CUSTOMER NAME</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Juan Dela Cruz" style={{ marginBottom: '10px' }} />
        <label style={labelStyle}>CONTACT NUMBER</label>
        <input type="text" value={contact} onChange={e => setContact(e.target.value)} placeholder="09XX XXX XXXX" />

        <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
          <button type="button" className="btn" style={{ flex: 1 }} disabled={saving} onClick={onClose}>SKIP</button>
          <button type="button" className="btn-primary" style={{ flex: 2 }} disabled={saving} onClick={save}>
            {saving ? 'SAVING...' : 'SAVE BACK ORDER'}
          </button>
        </div>
      </div>
    </div>
  );
};
