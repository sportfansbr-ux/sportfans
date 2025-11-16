require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const multer = require('multer');
const fs = require('fs');
const csv = require('csv-parse');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');
const mercadopago = require('mercadopago');
if(process.env.MP_ACCESS_TOKEN) mercadopago.configurations.setAccessToken(process.env.MP_ACCESS_TOKEN);

const prisma = new PrismaClient();
const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: 'tmp/' });

// GET products (optionally by slug)
app.get('/api/products', async (req, res) => {
  const { q, page = 1, pageSize = 24, slug } = req.query;
  if(slug){
    const p = await prisma.product.findMany({ where: { slug } });
    return res.json(p);
  }
  const where = q ? {
    OR: [{ title: { contains: q, mode: 'insensitive' } }, { description: { contains: q, mode: 'insensitive' } }]
  } : {};
  const products = await prisma.product.findMany({ where, skip: (page - 1) * pageSize, take: parseInt(pageSize) });
  res.json(products);
});

// Admin: create product
app.post('/api/admin/products', async (req, res) => {
  const data = req.body;
  try {
    const p = await prisma.product.create({ data });
    res.json(p);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Upload endpoint (dev): returns local path - replace with S3 in production
app.post('/api/upload', upload.single('file'), async (req, res) => {
  const file = req.file;
  const url = `/uploads/${file.filename}`;
  res.json({ url });
});

// CSV import
app.post('/api/admin/import-csv', upload.single('file'), async (req, res) => {
  const filePath = req.file.path;
  const parser = fs.createReadStream(filePath).pipe(csv.parse({ columns: true, skip_empty_lines: true }));
  const created = [];
  for await (const row of parser) {
    const images = row.image_urls ? row.image_urls.split('|') : [];
    const categories = row.categories ? row.categories.split('|') : [];
    try {
      const p = await prisma.product.create({
        data: {
          title: row.title,
          slug: row.slug || row.title.toLowerCase().replace(/[^a-z0-9]+/g,'-'),
          description: row.description || null,
          price: parseFloat(row.price) || 0,
          sku: row.sku || null,
          stock: parseInt(row.stock || '0'),
          categories,
          images
        }
      });
      created.push(p);
    } catch (err) {
      console.error('import error', err.message);
    }
  }
  fs.unlinkSync(filePath);
  res.json({ imported: created.length });
});

// Stripe checkout create session
app.post('/api/checkout/stripe', async (req, res) => {
  const { items, customerEmail } = req.body;
  const productIds = items.map(i => i.id);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
  const line_items = items.map(i => {
    const p = products.find(x => x.id === i.id);
    return {
      price_data: {
        currency: 'brl',
        product_data: { name: p.title },
        unit_amount: Math.round(p.price * 100),
      },
      quantity: i.qty,
    }
  });
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items,
    mode: 'payment',
    success_url: process.env.FRONTEND_URL + '/checkout/success?session_id={CHECKOUT_SESSION_ID}',
    cancel_url: process.env.FRONTEND_URL + '/checkout/cancel',
    customer_email: customerEmail,
  });
  const order = await prisma.order.create({ data: { status: 'pending', total: line_items.reduce((s, li) => s + (li.price_data.unit_amount/100) * li.quantity, 0), items: items } });
  res.json({ url: session.url });
});

// MercadoPago create preference
app.post('/api/checkout/mercadopago', async (req, res) => {
  const { items, payer } = req.body;
  const mpItems = items.map(i => ({ title: i.title, quantity: i.qty, unit_price: parseFloat(i.price) }));
  const preference = { items: mpItems, payer, back_urls: { success: process.env.FRONTEND_URL + '/checkout/success', failure: process.env.FRONTEND_URL + '/checkout/cancel', pending: process.env.FRONTEND_URL + '/checkout/pending' }, auto_return: 'approved' };
  const mpRes = await mercadopago.preferences.create(preference);
  res.json({ init_point: mpRes.body.init_point });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log('API running on', port));
