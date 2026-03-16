const { getBlobsStore } = require('./_store');
exports.handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: JSON.stringify({ ok:false, error:'Method not allowed' }) };
    const body = JSON.parse(event.body || '{}');
    if (!body.slug || !body.customerName || !body.customerPhone) return { statusCode: 400, body: JSON.stringify({ ok:false, error:'Missing order fields' }) };
    const store = getBlobsStore('orders');
    const key = 'orders_' + body.slug;
    const raw = await store.get(key, { type: 'text' });
    const orders = raw ? JSON.parse(raw) : [];
    const order = {
      id: 'o_' + Math.random().toString(36).slice(2,10),
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      items: body.items || [],
      total: Number(body.total || 0),
      language: body.language || 'en',
      status: 'New',
      slug: body.slug,
      createdAt: new Date().toISOString(),
      updates: [{ at: new Date().toISOString(), message: body.language === 'es' ? 'Recibimos tu pedido.' : 'We received your order.' }]
    };
    orders.unshift(order);
    await store.set(key, JSON.stringify(orders));
    return { statusCode: 200, body: JSON.stringify({ ok:true, order }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ ok:false, error:String(err.message || err) }) };
  }
};
