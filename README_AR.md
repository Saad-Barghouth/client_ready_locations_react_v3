# مشروع متابعة مواقع التصاريح — نسخة تسليم للعميل

هذه النسخة مصممة للعرض أمام العميل مباشرة: واجهة بسيطة، خريطة كبيرة، فلاتر واضحة، وأكواد قابلة للضغط مع تفاصيل كاملة لكل موقع.

## التشغيل

```bash
npm install
npm run dev
```

ثم افتح:

```text
http://localhost:5173
```

## الملفات الرئيسية

```text
client_ready_locations_react_v3/
├─ index.html
├─ package.json
├─ vite.config.js
├─ original_space_test_1.xlsx
├─ src/
│  ├─ App.jsx
│  ├─ main.jsx
│  ├─ styles.css
│  ├─ data/
│  │  └─ locations.json
│  ├─ config/
│  │  └─ symbology.js
│  ├─ utils/
│  │  ├─ formatters.js
│  │  └─ stats.js
│  └─ components/
│     ├─ Header.jsx
│     ├─ SummaryCards.jsx
│     ├─ FiltersPanel.jsx
│     ├─ Legend.jsx
│     ├─ ResultsList.jsx
│     ├─ MapPanel.jsx
│     ├─ DetailsPanel.jsx
│     ├─ AnalyticsPanel.jsx
│     └─ DataTable.jsx
└─ docs/
   ├─ FILES_DETAILS_AR.md
   ├─ SYMBOLOGY_AR.md
   └─ CLIENT_NOTES_AR.md
```

## أهم مميزات الواجهة

- خريطة تفاعلية تعرض جميع المواقع والمسارات.
- نقاط مختلفة الشكل حسب نوع الشبكة.
- خطوط المسار بين نقطة البداية ونقطة النهاية.
- فلاتر سهلة حسب البلدية، المدينة، الشبكة، الإغلاق، الخطورة، الخطة المرورية، والمنطقة الحساسة.
- قائمة أكواد قابلة للضغط.
- لوحة تفاصيل جانبية لكل موقع.
- شاشة تحليل مختصرة.
- شاشة جدول منظمة لكل السجلات.
- إمكانية تكبير الخريطة Fullscreen.
- إمكانية تغيير نوع الخريطة.

## ملاحظة عن البيانات

تم تحويل ملف Excel إلى JSON داخل:

```text
src/data/locations.json
```

وتم الاحتفاظ بنسخة الملف الأصلي باسم:

```text
original_space_test_1.xlsx
```
