// routes/cashierRoutes.js
const express = require('express');
const router = express.Router();
const cashierController = require('../controllers/cashierController');
const middleware = require('../middleware/authMiddleware');

// Cashier-facing features
router.get('/sales/new', middleware.verifyToken, cashierController.renderNewSaleForm );
router.post('/sales/temp-add',middleware.verifyToken, cashierController.tempAddProduct);
router.post('/sales/temp-edit', middleware.verifyToken, cashierController.tempEditProduct);
router.post('/sales/temp-remove',middleware.verifyToken, cashierController.tempRemoveProduct);
router.post('/sales',middleware.verifyToken, cashierController.createSale);
router.get('/sales/:id/receipt',middleware.verifyToken, cashierController.showReceipt);

module.exports = router;