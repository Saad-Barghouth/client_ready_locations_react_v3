import { networkSymbology, riskSymbology } from '../config/symbology.js';
import { formatCurrency, formatDate, formatNumber } from '../utils/formatters.js';

export default function DataTable({ items, selected, onSelect }) {
  return (
    <section className="card table-card">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>الكود</th>
              <th>الشبكة</th>
              <th>البلدية</th>
              <th>المدينة</th>
              <th>الإغلاق</th>
              <th>الخطورة</th>
              <th>الطول</th>
              <th>التكلفة</th>
              <th>تاريخ النهاية</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => {
              const symbol = networkSymbology[item.networkKey] || networkSymbology.unclassified;
              const risk = riskSymbology[item.riskLevel] || riskSymbology['منخفض'];
              return (
                <tr key={item.id} className={selected?.id === item.id ? 'selected' : ''} onClick={() => onSelect(item)}>
                  <td><b>#{item.code}</b></td>
                  <td><span className={`table-symbol marker-symbol tiny ${symbol.shape}`} style={{ '--marker-color': symbol.color, '--marker-soft': symbol.soft }} />{item.networkType}</td>
                  <td>{item.municipality}</td>
                  <td>{item.city}</td>
                  <td>{item.closureType}</td>
                  <td><span className="status-chip" style={{ '--chip-color': risk.color }}>{item.riskLevel}</span></td>
                  <td>{formatNumber(item.actualLengthMeters, 1)} م</td>
                  <td>{formatCurrency(item.estimatedCost)}</td>
                  <td>{formatDate(item.workEndDate)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
