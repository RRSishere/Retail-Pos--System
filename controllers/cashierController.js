const Product = require('../models/product');
const Sale = require('../models/sale');
const session = require('express-session');

// Render the sale form with cart
const renderNewSaleForm = async (req, res) => {
  const products = await Product.find({}, 'name');
  const cart = req.session.cart || [];
  res.render('cashier/newSale', { products, cart });
};

// Add product to cart with optional discount

const tempAddProduct = async (req, res) => {
  const { name, quantity, discount } = req.body;

  try {
    const product = await Product.findOne({ name: name.trim() });
    if (!product) return res.redirect('/cashier/sales/new');

    if (!req.session.cart) req.session.cart = [];

    const cart = req.session.cart;

    // Check by name, not SKU (or switch to use SKU in form)
    const alreadyInCart = cart.some(item => item.name === product.name);

    if (!alreadyInCart) {
      const appliedDiscount = product.discount > 0 ? product.discount : parseInt(discount || 0);

      cart.push({
        name: product.name,
        SKU: product.SKU,
        quantity: parseInt(quantity),
        price: product.price,
        discount: appliedDiscount
      });

      req.session.cart = cart;
    } else {
      // Optional: update existing quantity 
      const existing = cart.find(item => item.name === product.name);
      existing.quantity += parseInt(quantity);
    }

    res.redirect('/cashier/sales/new');
  } catch (error) {
    console.error("Error adding product to cart:", error);
    res.status(500).send('Server error');
  }
};


// Edit product in cart

const tempEditProduct = async (req, res) => {
  const { name, quantity, discount } = req.body;
  console.log(discount);
  const cart = req.session.cart || [];

  const index = cart.findIndex(item => item.name === name);

  if (index !== -1) {
    // Update quantity
    cart[index].quantity = parseInt(quantity);

    // Check DB for product discount
    const product = await Product.findOne({ name: name.trim() });
    console.log(product);
    if (product) {
      if (product.discount === 0) {
        // Only allow custom discount if DB discount is 0
        cart[index].discount = parseInt(discount || 0);
        console.log("hello");
      } else {
        // Don't change discount, keep the one from DB
        cart[index].discount = product.discount;
      }
    }
  }

  req.session.cart = cart;
  res.redirect('/cashier/sales/new');
};

// Remove product from cart

const tempRemoveProduct = (req, res) => {
  const { name } = req.body;
  const cart = req.session.cart || [];
  
 // using cart.filter() because it returns an array with items that do not match name
  req.session.cart = cart.filter(item => item.name !== name);
  res.redirect('/cashier/sales/new');
};

// Create and save the sale

const createSale = async (req, res) => {
  const cart = req.session.cart || [];
  const user = req.user;
  const { paymentType } = req.body;
  let discount=0;
  let total = 0;
  const saleItems = [];

  for (const item of cart) {
    const product = await Product.findOne({ name: item.name });
    if (!product) continue;


    
    const discountedPrice = item.price - item.discount;
    const itemTotal = discountedPrice * item.quantity;
    total += itemTotal;
    discount += item.discount;
    


    product.quantity -= item.quantity;
    await product.save();

    saleItems.push({
      product: product._id,
      quantity: item.quantity,
      priceAtSale: item.price,
    });
  }

  const sale = new Sale({
    items: saleItems,
    total,
    discount: discount,
    paymentType,
    soldBy: user.userId,//comes from JWT
    timestamp: new Date()
  });
  console.log(sale.total);


  const savedSale = await sale.save();
  req.session.cart = [];
  res.redirect(`/cashier/sales/${savedSale._id}/receipt`);
};

// Show sale receipt

const showReceipt = async (req, res) => {
  const sale = await Sale.findById(req.params.id).populate('items.product').populate('soldBy');
  if (!sale) return res.status(404).send('Sale not found');
  res.render('cashier/receipt', { sale });
};

module.exports = {
  renderNewSaleForm,
  tempAddProduct,
  tempEditProduct,
  tempRemoveProduct,
  createSale,
  showReceipt
};
