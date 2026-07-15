import { ChevronLeft, Copy, MapPin } from 'lucide-react';
import { closureSymbology, networkSymbology, riskSymbology } from '../config/symbology.js';
import { formatCurrency, formatNumber } from '../utils/formatters.js';

export default function ResultsList({ items, selected, onSelect }) {
  return (
    <section className="card results-card">
      <div className="card-title-row compact sticky-title">
        <div>
          <h2>الأكواد</h2>
          <p>اضغط على أي كود لعرضه على الخريطة.</p>
        </div>
        <strong className="count-pill">{items.length}</strong>
      </div>

      <div className="results-list">
        {items.map(item => (
          <ResultItem key={item.id} item={item} selected={selected?.id === item.id} onClick={() => onSelect(item)} />
        ))}
        {!items.length && <div className="empty-state">لا توجد نتائج مطابقة للفلاتر.</div>}
      </div>
    </section>
  );
}

function ResultItem({ item, selected, onClick }) {
  const symbol = networkSymbology[item.networkKey] || networkSymbology.unclassified;
  const risk = riskSymbology[item.riskLevel] || riskSymbology['منخفض'];
  const closure = closureSymbology[item.closureType] || closureSymbology['بدون إغلاق'];

  const copyCode = (event) => {
    event.stopPropagation();
    navigator.clipboard?.writeText(item.code);
  };

  return (
    <button className={`result-item ${selected ? 'active' : ''}`} onClick={onClick}>
      <div className="result-main">
        <span className={`marker-symbol small ${symbol.shape}`} style={{ '--marker-color': symbol.color, '--marker-soft': symbol.soft }} />
        <div>
          <div className="result-code">
            #{item.code}
            <span className="mini-copy" onClick={copyCode}><Copy size={13} /></span>
          </div>
          <div className="result-place"><MapPin size={13} />{item.city} - {item.district || 'غير محدد'}</div>
        </div>
      </div>

      <div className="chip-row">
        <span className="status-chip" style={{ '--chip-color': symbol.color }}>{item.networkType}</span>
        <span className="status-chip" style={{ '--chip-color': closure.color }}>{item.closureType}</span>
        <span className="status-chip" style={{ '--chip-color': risk.color }}>{item.riskLevel}</span>
      </div>

      <div className="result-numbers">
        <span>الطول: <b>{formatNumber(item.actualLengthMeters, 1)} م</b></span>
        <span>التكلفة: <b>{formatCurrency(item.estimatedCost)}</b></span>
      </div>
      <ChevronLeft className="result-arrow" size={18} />
    </button>
  );
}
