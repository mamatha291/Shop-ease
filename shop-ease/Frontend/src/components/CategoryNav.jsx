import { useEffect, useState } from 'react';
import api from '../api/client.js';

// Fallback list used only until the real categories load from the backend
// (and as a safety net if that call ever fails), so the nav never renders empty.
const FALLBACK_CATEGORIES = ['Shirts', 'Pants', 'Accessories', 'Mobiles', 'Mobile Accessories'];

const ICONS = {
  'Shirts': '👕',
  'Pants': '👖',
  'Accessories': '⌚',
  'Mobiles': '📱',
  'Mobile Accessories': '🎧',
};

export default function CategoryNav({ active, onSelect }) {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  useEffect(() => {
    let cancelled = false;
    api.get('/api/categories').then((res) => {
      if (cancelled) return;
      const names = (res.data || [])
        .map((c) => c.category_name ?? c.categoryName)
        .filter(Boolean);
      if (names.length > 0) {
        setCategories(names);
        // Keep the currently active category selected if it still exists;
        // otherwise default to the first real category so a stale/deleted
        // category from the fallback list never gets stuck as "active".
        if (!names.includes(active)) onSelect(names[0]);
      }
    }).catch(() => { /* keep the fallback list */ });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 overflow-x-auto">
        <div className="flex gap-2 py-3 min-w-max">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => onSelect(cat)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-colors whitespace-nowrap ${
                active === cat
                  ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600'
              }`}
            >
              <span>{ICONS[cat] || '🛍️'}</span>
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export { FALLBACK_CATEGORIES as CATEGORIES };
