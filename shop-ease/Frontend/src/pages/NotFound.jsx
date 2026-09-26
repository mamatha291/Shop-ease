import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <p className="text-7xl font-black text-blue-600">404</p>
      <h1 className="text-xl font-bold text-slate-800 mt-2">Page not found</h1>
      <p className="text-slate-500 mt-1">The page you're looking for doesn't exist.</p>
      <Link to="/" className="mt-6 bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors">
        Go home
      </Link>
    </div>
  );
}
