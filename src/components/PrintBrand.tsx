import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

// ------------------------------------------------------------------
// Shared print branding (panel: "lakihan ang company name" on everything printable)
// - COMPANY: single source of the shop's printed details
// - PrintBrandHeader: big logo + company name for reports / lists / receipts / labels
// - PrintSheet: renders a full-page printable document straight into <body>
//   (outside the app layout) so long lists print across multiple pages.
// ------------------------------------------------------------------

export const COMPANY = {
  name: 'BOSS RAP MOTOR SHOP',
  address: 'JP Rizal St., Baliuag, Bulacan',
  phone: '(0905) 123-4567',
  logo: '/boss-rap-logo.png'
};

type Variant = 'report' | 'receipt' | 'label';

const SIZES: Record<Variant, { logo: number; name: string; sub: string }> = {
  report: { logo: 64, name: '2rem', sub: '0.8rem' },
  receipt: { logo: 48, name: '1.6rem', sub: '0.74rem' },
  label: { logo: 0, name: '1.5rem', sub: '0.72rem' }
};

interface HeaderProps {
  variant?: Variant;
  /** Document title under the company name, e.g. "SALES REPORT" */
  title?: string;
  /** Extra lines (period, generated date, cashier...) */
  lines?: React.ReactNode[];
  showContact?: boolean;
}

export const PrintBrandHeader: React.FC<HeaderProps> = ({ variant = 'report', title, lines = [], showContact = true }) => {
  const s = SIZES[variant];
  const isReport = variant === 'report';
  return (
    <div
      className="print-brand-header"
      style={{
        textAlign: 'center',
        borderBottom: isReport ? '3px solid #000' : '1px dashed #94a3b8',
        paddingBottom: isReport ? '10px' : '8px',
        marginBottom: isReport ? '14px' : '10px',
        color: '#000'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
        {s.logo > 0 && (
          <img
            src={COMPANY.logo}
            alt=""
            style={{ height: `${s.logo}px`, width: 'auto' }}
            onError={e => { (e.target as HTMLElement).style.display = 'none'; }}
          />
        )}
        <div
          className="print-company-name"
          style={{ fontSize: s.name, fontWeight: 900, letterSpacing: '1.5px', lineHeight: 1.1, color: '#000', fontFamily: 'Arial, Helvetica, sans-serif' }}
        >
          {COMPANY.name}
        </div>
      </div>
      {showContact && (
        <div style={{ fontSize: s.sub, color: '#1e293b', marginTop: '4px', fontFamily: 'Arial, Helvetica, sans-serif' }}>
          {COMPANY.address} • Tel: {COMPANY.phone}
        </div>
      )}
      {title && (
        <div style={{ fontSize: isReport ? '1.15rem' : '0.86rem', fontWeight: 800, marginTop: '8px', letterSpacing: '1px', fontFamily: 'Arial, Helvetica, sans-serif' }}>
          {title}
        </div>
      )}
      {lines.map((l, i) => (
        <div key={i} style={{ fontSize: s.sub, color: '#334155', marginTop: '2px' }}>{l}</div>
      ))}
    </div>
  );
};

interface SheetProps {
  title: string;
  lines?: React.ReactNode[];
  children: React.ReactNode;
  /** Called after the print dialog closes */
  onDone?: () => void;
  /** Open the print dialog as soon as the sheet mounts (default true) */
  autoPrint?: boolean;
}

/**
 * Full-page printable document. Mount it, it prints, then calls onDone.
 * The app itself is hidden while printing so only this sheet is on paper.
 */
export const PrintSheet: React.FC<SheetProps> = ({ title, lines, children, onDone, autoPrint = true }) => {
  useEffect(() => {
    document.body.classList.add('has-print-sheet');
    let t: number | undefined;
    const after = () => onDone?.();
    if (autoPrint) {
      window.addEventListener('afterprint', after, { once: true });
      t = window.setTimeout(() => window.print(), 300);
    }
    return () => {
      if (t) window.clearTimeout(t);
      window.removeEventListener('afterprint', after);
      document.body.classList.remove('has-print-sheet');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <div className="print-sheet">
      <PrintBrandHeader variant="report" title={title} lines={lines} />
      {children}
      <div style={{ marginTop: '18px', fontSize: '0.7rem', color: '#475569', textAlign: 'center' }}>
        Printed {new Date().toLocaleString()} • {COMPANY.name} Sales & Inventory System
      </div>
    </div>,
    document.body
  );
};

/** Plain table style that prints cleanly in black & white. */
export const printTable: React.CSSProperties = { width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' };
export const printTh: React.CSSProperties = { border: '1px solid #000', padding: '5px 6px', background: '#e5e7eb', textAlign: 'left', fontWeight: 800 };
export const printTd: React.CSSProperties = { border: '1px solid #000', padding: '4px 6px', verticalAlign: 'top' };
