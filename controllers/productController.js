
const Product = require('../models/product');


//insert a new product
const createProduct = async (req,res) => {
    const {name ,SKU , price,category,quantity,discunt} = req.body;
    console.log(req.body);

    if(!name || !SKU || !price || !category || !quantity){
        return res.status(400).json({error: "fill all the fields"});
    }

    try{
        const product = new Product({ name, SKU , price, category , quantity });
        const result = await product.save();
        console.log("product saved to DB ", result);
        res.redirect('/admin/products'); 
    } catch(error){
        console.error("Error creating product: ", error);
        res.status(500).json({ msg: "server error"});
    }
}




// View all products
/*const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};*/





//update product
/*const updateProduct = async (req, res) => {
  const { sku } = req.params;

  try {
    const updated = await Product.findOneAndUpdate(
      { SKU: sku },
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Product not found by SKU' });
    }

    res.status(200).json({ msg: 'Product updated', product: updated });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};*/



//delete product 
/*const deleteProduct = async (req, res) => {
  const { sku } = req.params;

  try {
    const deleted = await Product.findOneAndDelete({ SKU: sku });

    if (!deleted) {
      return res.status(404).json({ error: 'Product not found by SKU' });
    }

    res.status(200).json({ msg: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};*/


const renderAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.render('admin/products', { products });
  } catch (err) {
    console.error("Error rendering product list:", err);
    res.status(500).send('Server error');
  }
};

const renderAddProductForm = (req, res) => {
  res.render('admin/addProduct');
};



const renderEditProductForm = async (req, res) => {
  const { sku } = req.params;

  try {
    const product = await Product.findOne({ SKU: sku });
    if (!product) {
      return res.status(404).send('Product not found');
    }

    res.render('admin/editProduct', { product });
  } catch (err) {
    console.error("Error rendering edit form:", err);
    res.status(500).send('Server error');
  }
};

// Admin: update product (form submission)
const updateProductFromForm = async (req, res) => {
  const { sku } = req.params;

  try {
    await Product.findOneAndUpdate({ SKU: sku }, req.body);
    res.redirect('/admin/products'); // redirect to updated product list
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).send('Server error');
  }
};

// Admin: delete product (form submission)
const deleteProductFromForm = async (req, res) => {
  const { sku } = req.params;

  try {
    await Product.findOneAndDelete({ SKU: sku });
    res.redirect('/admin/products'); // redirect to updated product list
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).send('Server error');
  }
};



module.exports ={
    createProduct,
    renderAllProducts,
    renderAddProductForm,
    renderEditProductForm,
    updateProductFromForm,
    deleteProductFromForm
};