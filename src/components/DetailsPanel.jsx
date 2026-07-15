import { CalendarDays, Copy, ExternalLink, MapPin, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { closureSymbology, networkSymbology, riskSymbology } from '../config/symbology.js';
import { cleanText, formatCurrency, formatDate, formatNumber } from '../utils/formatters.js';

export default function DetailsPanel({ item, collapsed, setCollapsed }) {
  if (!item) {
    return (
      <aside className={`details-panel ${collapsed ? 'collapsed' : ''}`}>
        <button className="details-toggle" onClick={() => setCollapsed(!collapsed)}>{collapsed ? <PanelRightOpen /> : <PanelRightClose />}</button>
        {!collapsed && <div className="empty-state">اختر كودًا لعرض التفاصيل.</div>}
      </aside>
    );
  }

  const symbol = networkSymbology[item.networkKey] || networkSymbology.unclassified;
  const risk = riskSymbology[item.riskLevel] || riskSymbology['منخفض'];
  const closure = closureSymbology[item.closureType] || closureSymbology['بدون إغلاق'];

  const copy = () => navigator.clipboard?.writeText(item.code);

  return (
    <aside className={`details-panel ${collapsed ? 'collapsed' : ''}`}>
      <button className="details-toggle" onClick={() => setCollapsed(!collapsed)}>{collapsed ? <PanelRightOpen /> : <PanelRightClose />}</button>

      {!collapsed && (
        <>
          <div className="details-header" style={{ '--accent': symbol.color }}>
            <div className="details-code-row">
              <span className={`marker-symbol ${symbol.shape}`} style={{ '--marker-color': symbol.color, '--marker-soft': symbol.soft }} />
              <div>
                <small>الكود</small>
                <h2>#{item.code}</h2>
              </div>
              <button className="icon-button" onClick={copy} title="نسخ الكود"><Copy size={17} /></button>
            </div>
            <div className="chip-row details-chips">
              <span className="status-chip" style={{ '--chip-color': symbol.color }}>{item.networkType}</span>
              <span className="status-chip" style={{ '--chip-color': closure.color }}>{item.closureType}</span>
              <span className="status-chip" style={{ '--chip-color': risk.color }}>خطورة {item.riskLevel}</span>
            </div>
          </div>

          <div className="quick-info">
            <Info label="البلدية" value={item.municipality} />
            <Info label="المدينة" value={item.city} />
            <Info label="الحي" value={item.district} />
            <Info label="نوع الطلب" value={item.requestType} />
          </div>

          <div className="details-scroll">
            <Section title="المؤشرات الرئيسية" defaultOpen>
              <div className="kpi-grid">
                <Kpi label="الطول الفعلي" value={`${formatNumber(item.actualLengthMeters, 1)} م`} />
                <Kpi label="مدة التنفيذ" value={`${formatNumber(item.executionDays, 1)} يوم`} />
                <Kpi label="التكلفة" value={formatCurrency(item.estimatedCost)} />
                <Kpi label="مؤشر الخطورة" value={`${formatNumber(item.riskScore)} / ١٠٠`} />
              </div>
            </Section>

            <Section title="الموقع والمسار" defaultOpen>
              <div className="field-grid">
                <Field label="الشارع" value={item.street} />
                <Field label="تصنيف الطريق" value={item.roadClass} />
                <Field label="طريقة الحفر" value={item.excavationMethod} />
                <Field label="منطقة حساسة" value={item.sensitiveArea} />
                <Field label="بداية المسار" value={pointText(item.startPoint)} />
                <Field label="نهاية المسار" value={pointText(item.endPoint)} />
              </div>
            </Section>

            <Section title="الجدول الزمني">
              <div className="timeline-row">
                <TimeItem label="بداية" value={formatDate(item.workStartDate)} />
                <TimeItem label="إصدار" value={formatDate(item.issueDate)} />
                <TimeItem label="نهاية" value={formatDate(item.workEndDate)} />
              </div>
            </Section>

            <Section title="التصريح والتنفيذ">
              <div className="field-grid">
                <Field label="رقم الرخصة" value={item.licenseNumber} />
                <Field label="رقم الطلب" value={item.requestNumber} />
                <Field label="حالة التصريح" value={item.permitStatus} />
                <Field label="مرحلة التنفيذ" value={item.executionStage} />
                <Field label="تصنيف الأعمال" value={item.workCategory} />
                <Field label="الخطة المرورية" value={item.trafficPlan} />
                <Field label="الطول المسجل" value={`${formatNumber(item.registeredPathLengthMeters, 1)} م`} />
                <Field label="الطول الفعلي" value={`${formatNumber(item.actualLengthMeters, 1)} م`} />
              </div>
            </Section>

            <Section title="الجهات والمقاول">
              <div className="field-grid">
                <Field label="الجهة المالكة" value={item.ownerEntity} wide />
                <Field label="رقم المقاول" value={item.contractorNumber} />
                <Field label="اسم المقاول" value={item.contractorName} wide />
                <Field label="رقم الاستشاري" value={item.consultantNumber} />
                <Field label="اسم الاستشاري" value={item.consultantName} wide />
              </div>
            </Section>

            <Section title="السداد">
              <div className="field-grid">
                <Field label="حالة السداد" value={item.paymentStatus} />
                <Field label="رقم السداد" value={item.paymentNumber} />
                <Field label="تاريخ السداد" value={formatDate(item.paymentDate)} />
                <Field label="مبلغ السداد" value={formatCurrency(item.paymentAmount)} />
              </div>
            </Section>

            <Section title="    التفاصيل ">
              <div className="raw-fields">
                {Object.entries(item.raw).map(([key, value]) => (
                  <div className="raw-field" key={key}>
                    <span>{key}</span>
                    <b>{cleanText(value)}</b>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        </>
      )}
    </aside>
  );
}

function Info({ label, value }) {
  return <div><small>{label}</small><strong>{cleanText(value)}</strong></div>;
}

function Kpi({ label, value }) {
  return <div className="details-kpi"><span>{label}</span><strong>{value}</strong></div>;
}

function Field({ label, value, wide }) {
  return <div className={`field-card ${wide ? 'wide' : ''}`}><span>{label}</span><strong>{cleanText(value)}</strong></div>;
}

function Section({ title, children, defaultOpen = false }) {
  return (
    <details className="details-section" open={defaultOpen}>
      <summary>{title}<ExternalLink size={14} /></summary>
      <div className="section-body">{children}</div>
    </details>
  );
}

function TimeItem({ label, value }) {
  return (
    <div className="time-item">
      <CalendarDays size={17} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function pointText(point) {
  if (!point) return '—';
  return `${point.lat.toFixed(6)}, ${point.lng.toFixed(6)}`;
}
