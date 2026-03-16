window.MenuFlowAPI = {
  async call(url, options={}) {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },
  publishStorefront(business) {
    return this.call('/.netlify/functions/publish-storefront', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ business })
    });
  },
  getStorefront(slug) {
    return this.call('/.netlify/functions/get-storefront?slug=' + encodeURIComponent(slug));
  },
  createOrder(payload) {
    return this.call('/.netlify/functions/create-order', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
  },
  getOrders(slug) {
    return this.call('/.netlify/functions/get-orders?slug=' + encodeURIComponent(slug));
  },
  getOrder(slug, orderId) {
    return this.call('/.netlify/functions/get-order?slug=' + encodeURIComponent(slug) + '&orderId=' + encodeURIComponent(orderId));
  },
  updateOrderStatus(payload) {
    return this.call('/.netlify/functions/update-order-status', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
  }
};
