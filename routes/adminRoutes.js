const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const adminController = require('../controllers/productController');
const saleController = require('../controllers/saleController');


// Render views
router.get('/sales', verifyToken,saleController.getSalesHistory);
router.get('/dashboard', verifyToken,(req, res) => res.render('admin/dashboard'));
router.get('/products',verifyToken,adminController.renderAllProducts);
router.get('/products/add',verifyToken,adminController.renderAddProductForm);
router.get('/products/edit/:sku',verifyToken,adminController.renderEditProductForm);
router.get('/sales/analytics', saleController.getSalesAnalytics);


// Handle form submissions
router.post('/products/add', verifyToken,adminController.createProduct);
router.post('/products/edit/:sku', verifyToken,adminController.updateProductFromForm);
router.post('/products/delete/:sku', verifyToken,adminController.deleteProductFromForm);

module.exports = router;
