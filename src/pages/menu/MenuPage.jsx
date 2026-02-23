import { useState, useEffect, useCallback } from 'react';
import { ShoppingCart, Search, Package, UtensilsCrossed } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getProducts } from '../../api/products';
import { getProductCategories } from '../../api/productCategories';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';

export default function MenuPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const companyId = user?.company_id;

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [cart, setCart] = useState([]);

  const fetchData = useCallback(async () => {
    if (!companyId) return;
    try {
      setLoading(true);
      setError(null);
      const [prodRes, catRes] = await Promise.all([
        getProducts(companyId, { per_page: 100, status: 'active' }),
        getProductCategories(companyId, { per_page: 100 }),
      ]);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch {
      setError('No se pudo cargar el menú. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const cartTotal = cart.reduce((sum, i) => sum + Number(i.precio) * i.qty, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  const filtered = products.filter((p) => {
    const matchSearch = p.nombre.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !selectedCategory || String(p.product_category_id) === selectedCategory;
    return matchSearch && matchCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  if (!companyId) {
    return (
      <div className="text-center py-16 text-gray-500">
        <UtensilsCrossed className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p className="font-medium">Sin restaurante asociado</p>
        <p className="text-sm mt-1">Tu cuenta no está vinculada a ningún restaurante.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menú</h1>
          <p className="text-gray-500 mt-1 text-sm">Elige tus platillos favoritos</p>
        </div>
        {cartCount > 0 && (
          <Button onClick={() => navigate('/orders')} className="relative">
            <ShoppingCart className="w-4 h-4" />
            <span>Ver pedido ({cartCount})</span>
            <span className="ml-1 font-bold">${cartTotal.toFixed(2)}</span>
          </Button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchData} className="text-red-600 underline font-medium">Reintentar</button>
        </div>
      )}

      {/* Search + Category filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar platillo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory('')}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !selectedCategory
                ? 'bg-brand-600 text-white'
                : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            Todos
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(String(cat.id))}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === String(cat.id)
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat.nombre}
            </button>
          ))}
        </div>
      </div>

      {/* Products grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">No hay productos disponibles</p>
          {search && <p className="text-sm mt-1">Prueba con otro término de búsqueda.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((product) => {
            const inCart = cart.find((i) => i.id === product.id);
            return (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                {product.imagen ? (
                  <img
                    src={product.imagen}
                    alt={product.nombre}
                    className="w-full h-40 object-cover bg-gray-100"
                  />
                ) : (
                  <div className="w-full h-40 bg-gray-100 flex items-center justify-center">
                    <Package className="w-10 h-10 text-gray-300" />
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900 leading-tight">{product.nombre}</h3>
                    <span className="shrink-0 font-bold text-brand-600">
                      ${Number(product.precio).toFixed(2)}
                    </span>
                  </div>
                  {product.descripcion && (
                    <p className="text-xs text-gray-500 line-clamp-2 mb-3">{product.descripcion}</p>
                  )}
                  <Button
                    size="sm"
                    className="w-full"
                    variant={inCart ? 'secondary' : 'primary'}
                    onClick={() => addToCart(product)}
                  >
                    {inCart ? `Agregar más (${inCart.qty})` : 'Agregar al pedido'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cart summary bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-brand-600 text-white p-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            <span className="font-medium">{cartCount} producto{cartCount > 1 ? 's' : ''}</span>
          </div>
          <span className="font-bold text-lg">${cartTotal.toFixed(2)}</span>
          <Button variant="secondary" size="sm" onClick={() => navigate('/orders')}>
            Confirmar pedido
          </Button>
        </div>
      )}
    </div>
  );
}
