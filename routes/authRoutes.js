
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const middleware = require('../middleware/authMiddleware');
const { verifyToken } = require('../middleware/authMiddleware');
// Render pages
router.get('/login',(req, res) => res.render('auth/login'));
router.get('/signup',(req, res) => res.render('auth/signup'));

// Handle forms
router.post('/signup',authController.signup);
router.post('/login',authController.login);
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  req.session.destroy(() => {
    res.redirect('/auth/login');
  });
});


module.exports = router;