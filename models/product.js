
const mongoose =require("mongoose");

const productSchema = new mongoose.Schema({
  name: String,
  SKU: { type: String, unique: true },
  price: Number,
  category: String,
  quantity: Number,
  discount: {type: Number ,default: 0}
});

module.exports = mongoose.model('Product', productSchema);