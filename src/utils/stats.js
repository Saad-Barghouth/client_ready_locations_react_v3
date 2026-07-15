export const emptyFilters = {
  search: '',
  municipality: '',
  city: '',
  networkKey: '',
  closureType: '',
  riskLevel: '',
  trafficPlan: '',
  sensitiveArea: ''
};

export function uniqueOptions(items, key) {
  return [...new Set(items.map(item => item[key]).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'ar'));
}

export function filterItems(items, filters) {
  const query = filters.search.trim().toLowerCase();
  return items.filter(item => {
    const haystack = [
      item.code,
      item.licenseNumber,
      item.requestNumber,
      item.municipality,
      item.city,
      item.district,
      item.street,
      item.networkType,
      item.contractorName,
      item.consultantName
    ].filter(Boolean).join(' ').toLowerCase();

    return (
      (!query || haystack.includes(query)) &&
      (!filters.municipality || item.municipality === filters.municipality) &&
      (!filters.city || item.city === filters.city) &&
      (!filters.networkKey || item.networkKey === filters.networkKey) &&
      (!filters.closureType || item.closureType === filters.closureType) &&
      (!filters.riskLevel || item.riskLevel === filters.riskLevel) &&
      (!filters.trafficPlan || item.trafficPlan === filters.trafficPlan) &&
      (!filters.sensitiveArea || item.sensitiveArea === filters.sensitiveArea)
    );
  });
}

export function calculateStats(items) {
  const total = items.length;
  const networkCount = new Set(items.map(item => item.networkKey)).size;
  const municipalities = new Set(items.map(item => item.municipality)).size;
  const cities = new Set(items.map(item => item.city)).size;
  const totalLength = items.reduce((sum, item) => sum + (Number(item.actualLengthMeters) || 0), 0);
  const totalCost = items.reduce((sum, item) => sum + (Number(item.estimatedCost) || 0), 0);
  const trafficPlans = items.filter(item => item.trafficPlan === 'نعم يلزم خطة مرورية').length;
  const sensitiveAreas = items.filter(item => item.sensitiveArea === 'نعم').length;
  const totalClosures = items.filter(item => item.closureType === 'إغلاق كلي').length;
  const partialClosures = items.filter(item => item.closureType === 'إغلاق جزئي').length;

  return {
    total,
    networkCount,
    municipalities,
    cities,
    totalLength,
    totalCost,
    trafficPlans,
    sensitiveAreas,
    totalClosures,
    partialClosures,
    byNetwork: groupBy(items, 'networkKey'),
    byClosure: groupBy(items, 'closureType'),
    byRisk: groupBy(items, 'riskLevel'),
    byMunicipality: groupBy(items, 'municipality')
  };
}

export function groupBy(items, key) {
  return items.reduce((acc, item) => {
    const value = item[key] || 'غير محدد';
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});
}

export function sortByPriority(items) {
  const weight = { 'حرج': 4, 'مرتفع': 3, 'متوسط': 2, 'منخفض': 1 };
  return [...items].sort((a, b) => (weight[b.riskLevel] || 0) - (weight[a.riskLevel] || 0) || Number(b.actualLengthMeters) - Number(a.actualLengthMeters));
}
