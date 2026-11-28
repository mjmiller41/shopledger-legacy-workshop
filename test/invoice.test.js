var test = require('node:test');
var assert = require('node:assert/strict');

var invoice = require('../lib/invoice');

test('invoice uses the HSN GST slab when a stored order line has no gstRate', function () {
  var figures = invoice.computeInvoiceFigures({
    customer: 'Meera Joshi',
    coupon: '',
    items: [{
      name: 'Rice',
      hsn: '1006',
      price: 610,
      qty: 1
    }]
  });

  assert.deepEqual(figures, {
    subtotal: 610,
    discount: 0,
    tax: 30.5,
    cgst: 15.25,
    sgst: 15.25,
    total: 640.5,
    rows: [{
      name: 'Rice',
      sku: '-',
      hsn: '1006',
      qty: 1,
      price: 610,
      gstPercent: 5,
      line: 610,
      lineTax: 30.5
    }]
  });
});

test('invoice uses a 12% HSN GST slab when a stored order line has no gstRate', function () {
  var figures = invoice.computeInvoiceFigures({
    coupon: '',
    items: [{
      name: 'Ghee',
      hsn: '0405',
      price: 100,
      qty: 1
    }]
  });

  assert.equal(figures.tax, 12);
  assert.equal(figures.cgst, 6);
  assert.equal(figures.sgst, 6);
  assert.equal(figures.total, 112);
  assert.equal(figures.rows[0].gstPercent, 12);
});

test('invoice matches checkout totals for the ₹1,020 SAVE10 order', function () {
  var figures = invoice.computeInvoiceFigures({
    customer: 'Anil Kulkarni',
    coupon: 'SAVE10',
    items: [{
      name: 'Dal',
      hsn: '0713',
      price: 1020,
      qty: 1
    }]
  });

  assert.equal(figures.subtotal, 1020);
  assert.equal(figures.tax, 45.9);
  assert.equal(figures.cgst, 22.95);
  assert.equal(figures.sgst, 22.95);
  assert.equal(figures.discount, 102);
  assert.equal(figures.total, 963.9);
  assert.equal(figures.rows[0].gstPercent, 5);
});

test('invoice applies the ₹150 SAVE10 cap before calculating GST', function () {
  var figures = invoice.computeInvoiceFigures({
    customer: 'Kalyani Foods (Wholesale)',
    coupon: 'SAVE10',
    items: [{
      name: 'Rice',
      hsn: '1006',
      price: 2240,
      qty: 1
    }]
  });

  assert.equal(figures.subtotal, 2240);
  assert.equal(figures.tax, 104.5);
  assert.equal(figures.cgst, 52.25);
  assert.equal(figures.sgst, 52.25);
  assert.equal(figures.discount, 150);
  assert.equal(figures.total, 2194.5);
});
