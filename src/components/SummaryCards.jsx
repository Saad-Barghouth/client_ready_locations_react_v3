import { AlertTriangle, BadgeDollarSign, CircleDot, TrafficCone } from 'lucide-react';
import { formatCurrency, formatNumber } from '../utils/formatters.js';

export default function SummaryCards({ stats }) {
  return (
    <section className="summary-grid">
      <Card icon={<CircleDot size={22} />} label="المواقع المعروضة" value={formatNumber(stats.total)} tone="blue" />
      <Card icon={<TrafficCone size={22} />} label="تحتاج خطة مرورية" value={formatNumber(stats.trafficPlans)} tone="orange" />
      <Card icon={<AlertTriangle size={22} />} label="إغلاق كلي / جزئي" value={`${formatNumber(stats.totalClosures)} / ${formatNumber(stats.partialClosures)}`} tone="red" />
      <Card icon={<BadgeDollarSign size={22} />} label="إجمالي التكلفة" value={formatCurrency(stats.totalCost)} tone="green" />
    </section>
  );
}

function Card({ icon, label, value, tone }) {
  return (
    <article className={`summary-card ${tone}`}>
      <div className="summary-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}
