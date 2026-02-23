import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, CheckCircle, XCircle, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getOrder } from '../../api/orders';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';

const STATUS_MAP = {
  pending:    { label: 'Pendiente',       variant: 'warning', icon: Clock },
  preparing:  { label: 'En preparación',  variant: 'info',    icon: Clock },
  ready:      { label: 'Listo para recoger', variant: 'success', icon: CheckCircle },
  delivered:  { label: 'Entregado',       variant: 'gray',    icon: CheckCircle },
  cancelled:  { label: 'Cancelado',       variant: 'error',   icon: XCircle },
};

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const companyId = user?.company_id;
  const branchId = user?.branch_id;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrder = useCallback(async () => {
    if (!companyId || !branchId || !orderId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await getOrder(companyId, branchId, orderId);
      setOrder(res.data.data || res.data);
    } catch {
      setError('No se pudo cargar el pedido.');
    } finally {
      setLoading(false);
    }
  }, [companyId, branchId, orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="text-center py-16 text-gray-500">
        <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p className="font-medium">{error || 'Pedido no encontrado'}</p>
        <Link to="/orders" className="text-brand-600 underline text-sm mt-2 inline-block">
          Volver a mis pedidos
        </Link>
      </div>
    );
  }

  const status = STATUS_MAP[order.status] || STATUS_MAP.pending;
  const StatusIcon = status.icon;

  return (
    <div>
      {/* Back */}
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Mis pedidos
      </Link>

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center">
          <StatusIcon className="w-6 h-6 text-brand-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pedido #{order.id}</h1>
          <div className="mt-1">
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>
        </div>
      </div>

      {/* Order items */}
      {order.items && order.items.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-4">
          <h2 className="font-semibold text-gray-900 mb-3">Productos</h2>
          <div className="flex flex-col gap-3">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center">
                    {item.quantity || item.qty || 1}
                  </span>
                  <span className="text-sm text-gray-900 truncate">
                    {item.nombre || item.product?.nombre || `Producto #${item.product_id}`}
                  </span>
                </div>
                <span className="shrink-0 text-sm font-medium text-gray-900">
                  ${Number((item.price || item.precio || 0) * (item.quantity || item.qty || 1)).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          {order.total && (
            <div className="border-t border-gray-100 mt-3 pt-3 flex items-center justify-between font-bold">
              <span>Total</span>
              <span className="text-brand-600">${Number(order.total).toFixed(2)}</span>
            </div>
          )}
        </div>
      )}

      {/* Notes */}
      {order.notas && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <h2 className="font-semibold text-gray-900 mb-2">Notas</h2>
          <p className="text-sm text-gray-600">{order.notas}</p>
        </div>
      )}
    </div>
  );
}
