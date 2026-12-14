// Merch API: isolated order persistence for the classroom cart and checkout demo.
import { Router } from 'express';
import { query } from '../db.js';
import { cleanText, handle, userEmail } from '../helpers.js';
const router = Router();

router.get(
  '/orders',
  handle(async (req, res) => {
    const email = userEmail(req);
    const orders = await query(
      `SELECT order_id AS orderId, customer_name AS customerName, total_amount AS totalAmount,
            order_status AS status, created_at AS createdAt
     FROM merch_orders WHERE user_email = ? ORDER BY order_id DESC LIMIT 30`,
      [email],
    );
    res.json(orders);
  }),
);

router.post(
  '/orders',
  handle(async (req, res) => {
    const customerName = cleanText(req.body.customerName);
    const phone = cleanText(req.body.phone);
    const address = cleanText(req.body.address);
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    if (!customerName || !phone || !address)
      return res
        .status(400)
        .json({ error: 'Please complete all checkout fields.' });
    if (!items.length)
      return res.status(400).json({ error: 'Your cart is empty.' });
    if (items.length > 50)
      return res
        .status(400)
        .json({ error: 'Too many different products in one order.' });
    const normalized = items.map((item) => ({
      id: Number(item.id),
      title: cleanText(item.title, 'Campus product').slice(0, 180),
      category: cleanText(item.category, 'campus').slice(0, 60),
      quantity: Math.max(
        1,
        Math.min(99, Number.parseInt(item.quantity, 10) || 1),
      ),
      price: Math.max(0, Number(item.price) || 0),
    }));
    const total = normalized.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    if (!Number.isFinite(total) || total <= 0)
      return res.status(400).json({ error: 'Invalid order total.' });
    const order = await query(
      'INSERT INTO merch_orders ' +
        '(user_email, customer_name, phone, delivery_address, total_amount) ' +
        'VALUES (?, ?, ?, ?, ?)',
      [userEmail(req), customerName, phone, address, total.toFixed(2)],
    );
    const values = normalized.map((item) => [
      order.insertId,
      item.id,
      item.title,
      item.category,
      item.quantity,
      item.price.toFixed(2),
    ]);
    await query(
      'INSERT INTO merch_order_items ' +
        '(order_id, product_id, product_title, product_category, quantity, unit_price) ' +
        'VALUES ?',
      [values],
    );
    res.status(201).json({
      orderId: order.insertId,
      totalAmount: total.toFixed(2),
      status: 'PLACED',
    });
  }),
);

router.get(
  '/orders/:id/items',
  handle(async (req, res) => {
    const rows = await query(
      `SELECT i.product_id AS productId, i.product_title AS title, i.product_category AS category,
            i.quantity, i.unit_price AS price
     FROM merch_order_items i JOIN merch_orders o ON o.order_id = i.order_id
     WHERE o.order_id = ? AND o.user_email = ?`,
      [Number(req.params.id), userEmail(req)],
    );
    res.json(rows);
  }),
);
export default router;
