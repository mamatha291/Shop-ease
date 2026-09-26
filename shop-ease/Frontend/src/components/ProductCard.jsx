import { useState } from 'react';

const FALLBACK_IMG = 'https://placehold.co/500x500/e2e8f0/64748b?text=No+Image';

export default function ProductCard({ product, onAddToCart }) {
  const [adding, setAdding] = useState(false);
  const image = product.images?.[0] || FALLBACK_IMG;
  const outOfStock = (product.stock ?? 0) <= 0;

  const handleAdd = async () => {
    setAdding(true);
    try {
      await onAddToCart(product);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      <div className="aspect-square bg-slate-50 overflow-hidden relative">
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {outOfStock && (
          <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded">
            OUT OF STOCK
          </span>
        )}
      </div>
      <div className="p-3 flex flex-col flex-1 gap-1">
        <h3 className="text-sm font-semibold text-slate-800 line-clamp-2 min-h-[2.5rem]">{product.name}</h3>
        <p className="text-xs text-slate-500 line-clamp-2">{product.description}</p>
        <div className="mt-auto pt-2 flex items-center justify-between">
          <span className="text-lg font-bold text-slate-900">₹{Number(product.price).toLocaleString('en-IN')}</span>
          <span className="text-[11px] text-slate-400">{product.stock} left</span>
        </div>
        <button
          onClick={handleAdd}
          disabled={outOfStock || adding}
          className="mt-2 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-semibold py-2 rounded-lg transition-colors"
        >
          {outOfStock ? 'Unavailable' : adding ? 'Adding...' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
