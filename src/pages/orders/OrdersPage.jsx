import { useState, useEffect, useCallback } from 'react';
import { ShoppingBag, Clock, CheckCircle, XCircle, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getOrders } from '../../api/orders';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';

const STATUS_MAP = {
  pending:    { label: 'Pendiente',   variant: 'warning', icon: Clock },
  preparing:  { label: 'En preparación', variant: 'info', icon: Clock },
  ready:      { label: 'Listo',       variant: 'success', icon: CheckCircle },
  delivered:  { label: 'Entregado',   variant: 'gray',    icon: CheckCircle },
  cancelled:  { label: 'Cancelado',   variant: 'error',   icon: XCircle },
};

export default function OrdersPage() {
  const { user } = useAuth();
  const companyId = user?.company_id;
  const branchId = user?.branch_id;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await getOrders(companyId, branchId, { per_page: 20 });
      setOrders(res.data.data || []);
    } catch {
      setError('No se pudieron cargar los pedidos.');
    } finally {
      setLoading(false);
    }
  }, [companyId, branchId]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  if (!companyId || !branchId) {
    return (
      <div className="text-center py-16 text-gray-500">
        <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p className="font-medium">Sin sucursal asociada</p>
        <p className="text-sm mt-1">Tu cuenta no está vinculada a ninguna sucursal.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mis pedidos</h1>
        <p className="text-gray-500 mt-1 text-sm">Historial y estado de tus pedidos</p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchOrders} className="text-red-600 underline font-medium">Reintentar</button>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">No tienes pedidos aún</p>
          <p className="text-sm mt-1">
            <Link to="/menu" className="text-brand-600 underline">Explora el menú</Link> para hacer tu primer pedido.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => {
            const status = STATUS_MAP[order.status] || STATUS_MAP.pending;
            const StatusIcon = status.icon;
            return (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center shrink-0">
                  <StatusIcon className="w-5 h-5 text-brand-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold text-gray-900">Pedido #{order.id}</span>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <p className="text-sm text-gray-500 truncate">
                    {order.items?.length || 0} productos · ${Number(order.total || 0).toFixed(2)}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
