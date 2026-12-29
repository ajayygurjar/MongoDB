const mongoose = require('mongoose');

const Schema = mongoose.Schema;

// The blueprint for a product document. _id is added automatically.
const productSchema = new Schema({
  title: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  // Reference to the user who created the product.
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

// Model name 'Product' -> collection 'products'
module.exports = mongoose.model('Product', productSchema);
