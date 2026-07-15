import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, ListChecks, Map, Table2 } from 'lucide-react';
import locationsData from './data/locations.json';
import Header from './components/Header.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import FiltersPanel from './components/FiltersPanel.jsx';
import Legend from './components/Legend.jsx';
import ResultsList from './components/ResultsList.jsx';
import MapPanel from './components/MapPanel.jsx';
import DetailsPanel from './components/DetailsPanel.jsx';
import AnalyticsPanel from './components/AnalyticsPanel.jsx';
import DataTable from './components/DataTable.jsx';
import { calculateStats, emptyFilters, filterItems, sortByPriority } from './utils/stats.js';

export default function App() {
  const allItems = locationsData.items || [];
  const [filters, setFilters] = useState(emptyFilters);
  const [selected, setSelected] = useState(allItems[0] || null);
  const [activeView, setActiveView] = useState('map');
  const [detailsCollapsed, setDetailsCollapsed] = useState(false);

  const filtered = useMemo(() => sortByPriority(filterItems(allItems, filters)), [allItems, filters]);
  const stats = useMemo(() => calculateStats(filtered), [filtered]);
  const globalStats = useMemo(() => calculateStats(allItems), [allItems]);

  const selectItem = useCallback((item) => {
    setSelected(item);
    setDetailsCollapsed(false);
  }, []);

  const resetFilters = () => setFilters(emptyFilters);

  useEffect(() => {
    if (!filtered.length) {
      setSelected(null);
      return;
    }
    if (!selected || !filtered.some(item => item.id === selected.id)) {
      setSelected(filtered[0]);
    }
  }, [filtered, selected]);

  return (
    <div className="app-shell">
      <Header stats={globalStats} />
      <SummaryCards stats={stats} />

      <div className={`client-layout ${detailsCollapsed ? 'details-collapsed' : ''}`}>
        <aside className="left-rail">
          <FiltersPanel
            items={allItems}
            filters={filters}
            setFilters={setFilters}
            resetFilters={resetFilters}
            resultCount={filtered.length}
          />
          <Legend />
        </aside>

        <main className="main-workspace">
          <div className="view-switcher">
            <Tab active={activeView === 'map'} onClick={() => setActiveView('map')} icon={<Map size={18} />} label="الخريطة" />
            <Tab active={activeView === 'analytics'} onClick={() => setActiveView('analytics')} icon={<BarChart3 size={18} />} label="تحليل" />
            <Tab active={activeView === 'table'} onClick={() => setActiveView('table')} icon={<Table2 size={18} />} label="جدول" />
            <Tab active={activeView === 'list'} onClick={() => setActiveView('list')} icon={<ListChecks size={18} />} label="الأكواد" />
          </div>

          {activeView === 'map' && <MapPanel items={filtered} selected={selected} onSelect={selectItem} />}
          {activeView === 'analytics' && <AnalyticsPanel stats={stats} />}
          {activeView === 'table' && <DataTable items={filtered} selected={selected} onSelect={selectItem} />}
          {activeView === 'list' && <ResultsList items={filtered} selected={selected} onSelect={selectItem} />}
        </main>

        <DetailsPanel item={selected} collapsed={detailsCollapsed} setCollapsed={setDetailsCollapsed} />
      </div>
    </div>
  );
}

function Tab({ active, onClick, icon, label }) {
  return <button className={active ? 'active' : ''} onClick={onClick}>{icon}{label}</button>;
}
