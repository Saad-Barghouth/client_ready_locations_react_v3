import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { uniqueOptions } from '../utils/stats.js';
import { networkSymbology } from '../config/symbology.js';

export default function FiltersPanel({ items, filters, setFilters, resetFilters, resultCount }) {
  const municipalities = uniqueOptions(items, 'municipality');
  const cities = uniqueOptions(items, 'city');
  const closures = uniqueOptions(items, 'closureType');
  const risks = uniqueOptions(items, 'riskLevel');

  const set = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));

  return (
    <section className="card filters-card">
      <div className="card-title-row">
        <div>
          <h2>تصفية النتائج</h2>
          <p>{resultCount} نتيجة حسب الاختيارات الحالية</p>
        </div>
        <SlidersHorizontal size={21} />
      </div>

      <label className="search-field">
        <Search size={18} />
        <input
          value={filters.search}
          onChange={(event) => set('search', event.target.value)}
          placeholder="ابحث بالكود، الرخصة، البلدية، الحي..."
        />
      </label>

      <div className="filter-group">
        <Field label="البلدية" value={filters.municipality} onChange={(v) => set('municipality', v)} options={municipalities} allLabel="كل البلديات" />
        <Field label="المدينة" value={filters.city} onChange={(v) => set('city', v)} options={cities} allLabel="كل المدن" />
        <Field label="نوع الإغلاق" value={filters.closureType} onChange={(v) => set('closureType', v)} options={closures} allLabel="كل الإغلاقات" />
        <Field label="مستوى الخطورة" value={filters.riskLevel} onChange={(v) => set('riskLevel', v)} options={risks} allLabel="كل المستويات" />
        <Field label="الخطة المرورية" value={filters.trafficPlan} onChange={(v) => set('trafficPlan', v)} options={['نعم يلزم خطة مرورية', 'لا يلزم خطة مرورية']} allLabel="الكل" />
        <Field label="منطقة حساسة" value={filters.sensitiveArea} onChange={(v) => set('sensitiveArea', v)} options={['نعم', 'لا']} allLabel="الكل" />
      </div>

      <div className="network-chips">
        <button className={!filters.networkKey ? 'active' : ''} onClick={() => set('networkKey', '')}>كل الشبكات</button>
        {Object.entries(networkSymbology).map(([key, symbol]) => (
          <button
            key={key}
            className={filters.networkKey === key ? 'active' : ''}
            onClick={() => set('networkKey', key)}
            style={{ '--chip-color': symbol.color }}
          >
            <span className={`marker-symbol tiny ${symbol.shape}`} style={{ '--marker-color': symbol.color, '--marker-soft': symbol.soft }} />
            {symbol.label}
          </button>
        ))}
      </div>

      <button className="reset-button" onClick={resetFilters}>
        <RotateCcw size={18} /> إعادة تعيين الفلاتر
      </button>
    </section>
  );
}

function Field({ label, value, onChange, options, allLabel }) {
  return (
    <label className="select-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{allLabel}</option>
        {options.map(option => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}
