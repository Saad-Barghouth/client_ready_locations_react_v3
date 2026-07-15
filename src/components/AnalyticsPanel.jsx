import { closureSymbology, networkSymbology, riskSymbology } from '../config/symbology.js';
import { formatCurrency, formatNumber } from '../utils/formatters.js';

export default function AnalyticsPanel({ stats }) {
  return (
    <section className="analytics-grid">
      <DistributionCard title="توزيع الشبكات" data={stats.byNetwork} resolver={(key) => networkSymbology[key] || networkSymbology.unclassified} total={stats.total} />
      <DistributionCard title="توزيع الإغلاقات" data={stats.byClosure} resolver={(key) => closureSymbology[key] || { label: key, color: '#64748b' }} total={stats.total} />
      <DistributionCard title="توزيع الخطورة" data={stats.byRisk} resolver={(key) => riskSymbology[key] || { label: key, color: '#64748b' }} total={stats.total} />
      <section className="card insight-card">
        <h2>أرقام التشغيل</h2>
        <div className="insight-list">
          <div><span>إجمالي المواقع</span><strong>{formatNumber(stats.total)}</strong></div>
          <div><span>إجمالي الأطوال</span><strong>{formatNumber(stats.totalLength, 1)} م</strong></div>
          <div><span>إجمالي التكلفة</span><strong>{formatCurrency(stats.totalCost)}</strong></div>
          <div><span>مناطق حساسة</span><strong>{formatNumber(stats.sensitiveAreas)}</strong></div>
        </div>
      </section>
    </section>
  );
}

function DistributionCard({ title, data, resolver, total }) {
  const rows = Object.entries(data).sort((a, b) => b[1] - a[1]);
  return (
    <section className="card distribution-card">
      <h2>{title}</h2>
      <div className="distribution-list">
        {rows.map(([key, value]) => {
          const symbol = resolver(key);
          const percent = total ? (value / total) * 100 : 0;
          return (
            <div className="distribution-row" key={key}>
              <div className="distribution-label">
                <span style={{ background: symbol.color }} />
                <strong>{symbol.label || key}</strong>
                <b>{value}</b>
              </div>
              <div className="bar-track"><div style={{ width: `${percent}%`, background: symbol.color }} /></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
