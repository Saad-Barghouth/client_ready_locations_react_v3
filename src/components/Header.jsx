import { Building2, MapPinned, Network, Route } from 'lucide-react';
import { formatNumber } from '../utils/formatters.js';

export default function Header({ stats }) {
  return (
    <header className="topbar">
      <div className="brand-block">
        <div className="brand-mark">GIS</div>
        <div>
          <h1>متابعة مواقع التصاريح</h1>
          <p>خريطة تشغيلية لعرض الأكواد، المسارات، الإغلاقات، وتفاصيل كل موقع.</p>
        </div>
      </div>

      <div className="top-metrics">
        <Metric icon={<MapPinned size={20} />} label="المواقع" value={stats.total} />
        <Metric icon={<Network size={20} />} label="الشبكات" value={stats.networkCount} />
        <Metric icon={<Building2 size={20} />} label="البلديات" value={stats.municipalities} />
        <Metric icon={<Route size={20} />} label="الطول" value={`${formatNumber(stats.totalLength, 1)} م`} />
      </div>
    </header>
  );
}

function Metric({ icon, label, value }) {
  return (
    <div className="top-metric">
      <span>{icon}</span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  );
}
