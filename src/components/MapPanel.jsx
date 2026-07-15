import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, LocateFixed, Maximize2 } from 'lucide-react';
import { closureSymbology, defaultNetworkSymbol, mapBaseLayers, networkSymbology, riskSymbology } from '../config/symbology.js';
import { cleanText, formatCurrency, formatDate, formatNumber } from '../utils/formatters.js';

export default function MapPanel({ items, selected, onSelect }) {
  const mapRef = useRef(null);
  const baseLayerRef = useRef(null);
  const featuresRef = useRef(null);
  const selectedRef = useRef(null);
  const mapViewportRef = useRef(null);
  const previousSelectedIdRef = useRef(null);
  const [baseMap, setBaseMap] = useState('light');
  const focusItem = selected || items[0] || null;

  const insights = useMemo(() => {
    const totalLength = items.reduce((sum, item) => sum + (Number(item.actualLengthMeters) || 0), 0);
    const totalCost = items.reduce((sum, item) => sum + (Number(item.estimatedCost) || 0), 0);
    const sensitiveAreas = items.filter(item => item.sensitiveArea === 'نعم').length;
    const urgentItems = items.filter(item => item.riskLevel === 'حرج' || item.riskLevel === 'مرتفع').length;

    return {
      totalLength,
      totalCost,
      sensitiveAreas,
      urgentItems,
      topMunicipalities: rankItems(items, item => item.municipality).slice(0, 4).map(([label, value]) => ({
        key: label,
        label,
        value,
        color: '#0ea5e9'
      })),
      topNetworks: rankItems(items, item => item.networkKey).slice(0, 4).map(([key, value]) => {
        const symbol = networkSymbology[key] || defaultNetworkSymbol;
        return {
          key,
          label: symbol.label,
          value,
          color: symbol.color,
          shape: symbol.shape,
          soft: symbol.soft,
          hint: symbol.meaning
        };
      })
    };
  }, [items]);

  useEffect(() => {
    if (mapRef.current) return;

    const map = L.map('client-map', {
      zoomControl: false,
      preferCanvas: true
    }).setView([26.32, 50.05], 10);

    L.control.zoom({ position: 'bottomleft' }).addTo(map);
    const base = mapBaseLayers[baseMap];
    baseLayerRef.current = L.tileLayer(base.url, { attribution: base.attribution }).addTo(map);
    featuresRef.current = L.layerGroup().addTo(map);
    selectedRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      baseLayerRef.current = null;
      featuresRef.current = null;
      selectedRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    const base = mapBaseLayers[baseMap];
    if (baseLayerRef.current) mapRef.current.removeLayer(baseLayerRef.current);
    baseLayerRef.current = L.tileLayer(base.url, { attribution: base.attribution }).addTo(mapRef.current);
  }, [baseMap]);

  useEffect(() => {
    if (!mapRef.current || !featuresRef.current) return;

    const map = mapRef.current;
    const layer = featuresRef.current;
    layer.clearLayers();
    const bounds = [];

    items.forEach(item => {
      const symbol = networkSymbology[item.networkKey] || defaultNetworkSymbol;
      const routePoints = [toLatLng(item.startPoint), toLatLng(item.endPoint)].filter(Boolean);

      if (routePoints.length >= 2) {
        const route = L.polyline(routePoints, {
          color: symbol.color,
          weight: item.closureType === 'إغلاق كلي' ? 7 : 5,
          opacity: 0.84,
          dashArray: getRouteDash(item),
          lineCap: 'round'
        }).addTo(layer);
        route.on('click', () => onSelect(item));
        route.bindTooltip(makeTooltip(item), { sticky: true, direction: 'top' });
        routePoints.forEach(point => bounds.push(point));
      }

      const center = toLatLng(item.center);
      if (center) {
        const marker = L.marker(center, {
          icon: makeMarker(item, selected?.id === item.id)
        }).addTo(layer);
        marker.on('click', () => onSelect(item));
        marker.bindPopup(makePointPopup(item), { maxWidth: 360, closeButton: false, className: 'map-popup-shell', offset: [0, -14] });
        bounds.push(center);
      }
    });

    if (bounds.length) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    }
  }, [items, selected?.id, onSelect]);

  useEffect(() => {
    if (!mapRef.current || !selectedRef.current) return;
    const map = mapRef.current;
    const layer = selectedRef.current;
    layer.clearLayers();
    if (!selected) {
      previousSelectedIdRef.current = null;
      return;
    }

    const shouldMoveViewport =
      previousSelectedIdRef.current !== null && previousSelectedIdRef.current !== selected.id;
    previousSelectedIdRef.current = selected.id;

    const symbol = networkSymbology[selected.networkKey] || defaultNetworkSymbol;
    const routePoints = [toLatLng(selected.startPoint), toLatLng(selected.endPoint)].filter(Boolean);

    if (routePoints.length >= 2) {
      const halo = L.polyline(routePoints, {
        color: '#0f172a',
        weight: 13,
        opacity: 0.18,
        lineCap: 'round'
      }).addTo(layer);

      const selectedLine = L.polyline(routePoints, {
        color: symbol.color,
        weight: 8,
        opacity: 1,
        lineCap: 'round'
      }).addTo(layer);

      L.circleMarker(routePoints[0], {
        radius: 8,
        color: '#fff',
        weight: 3,
        fillColor: '#16a34a',
        fillOpacity: 1
      }).bindTooltip('بداية المسار').addTo(layer);

      L.circleMarker(routePoints[routePoints.length - 1], {
        radius: 8,
        color: '#fff',
        weight: 3,
        fillColor: '#dc2626',
        fillOpacity: 1
      }).bindTooltip('نهاية المسار').addTo(layer);

      if (shouldMoveViewport) {
        map.fitBounds(selectedLine.getBounds(), { padding: [85, 85], maxZoom: 16 });
      }
      return;
    }

    const center = toLatLng(selected.center);
    if (center && shouldMoveViewport) map.flyTo(center, 15, { duration: 0.7 });
  }, [selected]);

  const focusAll = () => {
    if (!mapRef.current || !featuresRef.current) return;
    const bounds = [];
    items.forEach(item => {
      [toLatLng(item.startPoint), toLatLng(item.endPoint), toLatLng(item.center)].filter(Boolean).forEach(point => bounds.push(point));
    });
    if (bounds.length) mapRef.current.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
  };

  const toggleFullscreen = () => {
    const el = mapViewportRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) document.exitFullscreen?.();
    else if (!document.fullscreenElement) el.requestFullscreen?.();
    else document.exitFullscreen?.();
    setTimeout(() => mapRef.current?.invalidateSize(), 250);
  };

  return (
    <section className="map-panel">
      <div className="map-toolbar">
        <div>
          <h2>الخريطة</h2>
          <p>{items.length} موقع ظاهر</p>
        </div>
        <div className="map-actions">
          <button onClick={focusAll}><LocateFixed size={17} /> عرض الكل</button>
          <button onClick={toggleFullscreen}><Maximize2 size={17} /> تكبير</button>
          <label>
            <Layers size={17} />
            <select value={baseMap} onChange={(event) => setBaseMap(event.target.value)}>
              {Object.entries(mapBaseLayers).map(([key, layer]) => <option key={key} value={key}>{layer.label}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="map-stage">
        <div className="map-viewport" ref={mapViewportRef}>
          <div id="client-map" />
        </div>

        {!!items.length && (
          <div className="map-insights-section">
            <div className="map-overlay-grid hero">
              <SelectionSpotlight item={focusItem} />
              <OverviewSpotlight
                total={items.length}
                totalLength={insights.totalLength}
                totalCost={insights.totalCost}
                sensitiveAreas={insights.sensitiveAreas}
                urgentItems={insights.urgentItems}
              />
            </div>

            <div className="map-overlay-grid secondary">
              <RankingCard title="أعلى البلديات" subtitle="حسب النتائج الحالية" rows={insights.topMunicipalities} total={items.length} />
              <RankingCard title="أكثر الشبكات ظهورًا" subtitle="توزيع مباشر من الفلاتر" rows={insights.topNetworks} total={items.length} />
            </div>
          </div>
        )}

        {!items.length && (
          <div className="map-empty-state">
            <strong>لا توجد نتائج مطابقة</strong>
            <span>غيّر الفلاتر أو أعد تعيينها لعرض المواقع والمسارات مرة أخرى.</span>
          </div>
        )}
      </div>
    </section>
  );
}

function SelectionSpotlight({ item }) {
  if (!item) return null;

  const symbol = networkSymbology[item.networkKey] || defaultNetworkSymbol;
  const risk = riskSymbology[item.riskLevel] || riskSymbology['منخفض'];
  const closure = closureSymbology[item.closureType] || closureSymbology['بدون إغلاق'];
  const place = [cleanText(item.city), cleanText(item.district)].filter(value => value !== '—').join(' - ') || cleanText(item.municipality);
  const street = cleanText(item.street) === '—' ? cleanText(item.roadClass) : cleanText(item.street);

  return (
    <article className="map-overlay-card map-focus-card">
      <div className="overlay-title-row">
        <div>
          <span className="overlay-eyebrow">العنصر المحدد</span>
          <h3>#{item.code}</h3>
        </div>
        <span className={`marker-symbol small ${symbol.shape}`} style={{ '--marker-color': symbol.color, '--marker-soft': symbol.soft }} />
      </div>

      <p className="map-focus-subtitle">{cleanText(item.networkType)} في {place}</p>

      <div className="chip-row">
        <span className="status-chip" style={{ '--chip-color': symbol.color }}>{cleanText(item.networkType)}</span>
        <span className="status-chip" style={{ '--chip-color': closure.color }}>{cleanText(item.closureType)}</span>
        <span className="status-chip" style={{ '--chip-color': risk.color }}>خطورة {cleanText(item.riskLevel)}</span>
      </div>

      <div className="map-focus-grid">
        <InfoTile label="الشارع / التصنيف" value={street} />
        <InfoTile label="تاريخ النهاية" value={formatDate(item.workEndDate)} />
        <InfoTile label="الطول الفعلي" value={`${formatNumber(item.actualLengthMeters, 1)} م`} />
        <InfoTile label="التكلفة" value={formatCurrency(item.estimatedCost)} />
      </div>
    </article>
  );
}

function OverviewSpotlight({ total, totalLength, totalCost, sensitiveAreas, urgentItems }) {
  return (
    <article className="map-overlay-card map-overview-card">
      <div className="overlay-title-row">
        <div>
          <span className="overlay-eyebrow">ملخص النتائج</span>
          <h3>نظرة سريعة</h3>
        </div>
        <small>يتحدث مع الفلاتر الحالية</small>
      </div>

      <div className="map-kpi-grid">
        <InfoTile label="إجمالي النتائج" value={formatNumber(total)} accent="#0ea5e9" />
        <InfoTile label="الطول الفعلي" value={`${formatNumber(totalLength, 1)} م`} accent="#0f766e" />
        <InfoTile label="إجمالي التكلفة" value={formatCurrency(totalCost)} accent="#ea580c" />
        <InfoTile label="عالية الخطورة" value={formatNumber(urgentItems)} accent="#dc2626" />
        <InfoTile label="مناطق حساسة" value={formatNumber(sensitiveAreas)} accent="#7c3aed" />
      </div>
    </article>
  );
}

function RankingCard({ title, subtitle, rows, total }) {
  return (
    <article className="map-overlay-card map-ranking-card">
      <div className="overlay-title-row">
        <div>
          <span className="overlay-eyebrow">{subtitle}</span>
          <h3>{title}</h3>
        </div>
      </div>

      <div className="map-ranking-list">
        {rows.map((row) => {
          const percent = total ? (row.value / total) * 100 : 0;
          return (
            <div className="map-ranking-row" key={row.key}>
              <div className="map-ranking-head">
                <div className="map-ranking-label">
                  {row.shape && <span className={`marker-symbol tiny ${row.shape}`} style={{ '--marker-color': row.color, '--marker-soft': row.soft }} />}
                  <strong>{row.label}</strong>
                  {row.hint && <small>{row.hint}</small>}
                </div>
                <b>{formatNumber(row.value)}</b>
              </div>
              <div className="bar-track">
                <div style={{ width: `${percent}%`, background: row.color }} />
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}

function InfoTile({ label, value, accent }) {
  return (
    <div className="map-info-tile" style={accent ? { '--tile-accent': accent } : undefined}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function rankItems(items, selector) {
  const counts = new Map();

  items.forEach((item) => {
    const key = selector(item) || 'غير محدد';
    counts.set(key, (counts.get(key) || 0) + 1);
  });

  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function toLatLng(point) {
  if (!point || typeof point.lat !== 'number' || typeof point.lng !== 'number') return null;
  return [point.lat, point.lng];
}

function getRouteDash(item) {
  if (item.closureType === 'بدون إغلاق') return '2,10';
  if (item.excavationMethod === 'أفقي') return '10,8';
  return null;
}

function makeMarker(item, selected) {
  const symbol = networkSymbology[item.networkKey] || defaultNetworkSymbol;
  return L.divIcon({
    className: '',
    iconSize: [48, 48],
    iconAnchor: [24, 24],
    html: `
      <div class="map-marker-shell ${selected ? 'selected' : ''} risk-${item.riskLevel}" style="--marker-color:${symbol.color};--marker-soft:${symbol.soft}">
        <div class="marker-symbol ${symbol.shape}"></div>
      </div>
    `
  });
}

function makeTooltip(item) {
  return `
    <div class="map-tooltip" dir="rtl">
      <strong>#${item.code}</strong>
      <span>${item.networkType}</span>
      <span>${item.municipality} - ${item.district || 'غير محدد'}</span>
    </div>
  `;
}

function makePopup(item) {
  const symbol = networkSymbology[item.networkKey] || defaultNetworkSymbol;
  return `
    <div class="map-popup" dir="rtl">
      <div class="popup-head"><span class="marker-symbol tiny ${symbol.shape}" style="--marker-color:${symbol.color};--marker-soft:${symbol.soft}"></span><b>#${item.code}</b></div>
      <div><b>البلدية:</b> ${item.municipality || '—'}</div>
      <div><b>الحي:</b> ${item.district || '—'}</div>
      <div><b>الشبكة:</b> ${item.networkType || '—'}</div>
      <div><b>الإغلاق:</b> ${item.closureType || '—'}</div>
      <div><b>الطول:</b> ${formatNumber(item.actualLengthMeters, 1)} م</div>
      <div><b>التكلفة:</b> ${formatCurrency(item.estimatedCost)}</div>
    </div>
  `;
}

function makePointPopup(item) {
  const symbol = networkSymbology[item.networkKey] || defaultNetworkSymbol;
  const closure = closureSymbology[item.closureType] || closureSymbology['بدون إغلاق'];
  const risk = riskSymbology[item.riskLevel] || riskSymbology['منخفض'];
  const place = [cleanText(item.municipality), cleanText(item.district)].filter(value => value !== '—').join(' - ') || cleanText(item.city);
  const street = cleanText(item.street) === '—' ? cleanText(item.roadClass) : cleanText(item.street);

  return `
    <div class="map-popup-card" dir="rtl">
      <div class="map-popup-top">
        <div class="popup-head">
          <span class="marker-symbol tiny ${symbol.shape}" style="--marker-color:${symbol.color};--marker-soft:${symbol.soft}"></span>
          <div class="map-popup-title">
            <b>#${item.code}</b>
            <small>${place}</small>
          </div>
        </div>
      </div>

      <div class="map-popup-chips">
        <span class="status-chip" style="--chip-color:${symbol.color}">${cleanText(item.networkType)}</span>
        <span class="status-chip" style="--chip-color:${closure.color}">${cleanText(item.closureType)}</span>
        <span class="status-chip" style="--chip-color:${risk.color}">خطورة ${cleanText(item.riskLevel)}</span>
      </div>

      <div class="map-popup-grid">
        ${popupField('الشارع / التصنيف', street)}
        ${popupField('نهاية العمل', formatDate(item.workEndDate))}
        ${popupField('الطول الفعلي', `${formatNumber(item.actualLengthMeters, 1)} م`)}
        ${popupField('التكلفة', formatCurrency(item.estimatedCost))}
      </div>
    </div>
  `;
}

function popupField(label, value) {
  return `
    <div class="map-popup-field">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `;
}
