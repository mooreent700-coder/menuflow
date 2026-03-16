const { getBlobsStore } = require('./_store');
exports.handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: JSON.stringify({ ok:false, error:'Method not allowed' }) };
    const body = JSON.parse(event.body || '{}');
    if (!body.slug || !body.orderId || !body.status) return { statusCode: 400, body: JSON.stringify({ ok:false, error:'Missing slug, orderId, or status' }) };
    const store = getBlobsStore('orders');
    const key = 'orders_' + body.slug;
    const raw = await store.get(key, { type: 'text' });
    const orders = raw ? JSON.parse(raw) : [];
    const order = orders.find(o => o.id === body.orderId);
    if (!order) return { statusCode: 404, body: JSON.stringify({ ok:false, error:'Order not found' }) };
    order.status = body.status;
    const isEs = order.language === 'es';
    const messages = {
      New: isEs ? 'Recibimos tu pedido.' : 'We received your order.',
      Preparing: isEs ? 'Tu pedido se está preparando.' : 'Your order is being prepared.',
      Ready: isEs ? 'Tu pedido está listo.' : 'Your order is ready.',
      Completed: isEs ? 'Tu pedido fue completado.' : 'Your order was completed.',
      Cancelled: isEs ? 'Tu pedido fue cancelado.' : 'Your order was cancelled.'
    };
    if (!Array.isArray(order.updates)) order.updates = [];
    order.updates.unshift({ at: new Date().toISOString(), message: messages[body.status] || body.status });
    await store.set(key, JSON.stringify(orders));
    return { statusCode: 200, body: JSON.stringify({ ok:true, order }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ ok:false, error:String(err.message || err) }) };
  }
};
