export const networkSymbology = {
  electricity: {
    label: 'شبكة الكهرباء',
    color: '#f59e0b',
    soft: '#fff7ed',
    shape: 'diamond',
    meaning: 'أعمال كهرباء'
  },
  irrigation: {
    label: 'شبكة الري',
    color: '#10b981',
    soft: '#ecfdf5',
    shape: 'circle',
    meaning: 'أعمال ري وزراعة'
  },
  sewer: {
    label: 'شبكة الصرف',
    color: '#06b6d4',
    soft: '#ecfeff',
    shape: 'square',
    meaning: 'أعمال صرف'
  },
  water: {
    label: 'شبكة المياه',
    color: '#2563eb',
    soft: '#eff6ff',
    shape: 'hexagon',
    meaning: 'أعمال مياه'
  },
  telecom: {
    label: 'شبكة خطوط الهاتف',
    color: '#8b5cf6',
    soft: '#f5f3ff',
    shape: 'triangle',
    meaning: 'اتصالات'
  },
  unclassified: {
    label: 'لم تصنف',
    color: '#64748b',
    soft: '#f8fafc',
    shape: 'pin',
    meaning: 'غير مصنف'
  }
};

export const defaultNetworkSymbol = networkSymbology.unclassified;

export const closureSymbology = {
  'إغلاق كلي': { label: 'إغلاق كلي', color: '#dc2626', className: 'danger' },
  'إغلاق جزئي': { label: 'إغلاق جزئي', color: '#ea580c', className: 'warning' },
  'بدون إغلاق': { label: 'بدون إغلاق', color: '#16a34a', className: 'success' }
};

export const riskSymbology = {
  'منخفض': { label: 'منخفض', color: '#16a34a', className: 'success' },
  'متوسط': { label: 'متوسط', color: '#0284c7', className: 'info' },
  'مرتفع': { label: 'مرتفع', color: '#ea580c', className: 'warning' },
  'حرج': { label: 'حرج', color: '#dc2626', className: 'danger' }
};

export const mapBaseLayers = {
  light: {
    label: 'خريطة فاتحة',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors'
  },
  topo: {
    label: 'خريطة تضاريس',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors, SRTM | &copy; OpenTopoMap'
  }
};
