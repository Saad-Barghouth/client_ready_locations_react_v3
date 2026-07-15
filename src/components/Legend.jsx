import { closureSymbology, networkSymbology, riskSymbology } from '../config/symbology.js';

export default function Legend() {
  return (
    <section className="card legend-card">
      <div className="card-title-row compact">
        <div>
          <h2>مفاتيح الخريطة</h2>
          <p>النقاط مختلفة حسب نوع الشبكة.</p>
        </div>
      </div>

      <div className="legend-section">
        <h3>نوع الشبكة</h3>
        {Object.entries(networkSymbology).map(([key, symbol]) => (
          <div className="legend-item" key={key}>
            <span className={`marker-symbol ${symbol.shape}`} style={{ '--marker-color': symbol.color, '--marker-soft': symbol.soft }} />
            <div>
              <strong>{symbol.label}</strong>
              <small>{symbol.meaning}</small>
            </div>
          </div>
        ))}
      </div>

      <div className="legend-section split">
        <div>
          <h3>الإغلاق</h3>
          {Object.entries(closureSymbology).map(([key, item]) => (
            <div className="mini-legend" key={key}><span style={{ background: item.color }} />{item.label}</div>
          ))}
        </div>
        <div>
          <h3>الخطورة</h3>
          {Object.entries(riskSymbology).map(([key, item]) => (
            <div className="mini-legend" key={key}><span style={{ background: item.color }} />{item.label}</div>
          ))}
        </div>
      </div>
    </section>
  );
}
