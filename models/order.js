const mongoose = require('mongoose');

const Schema = mongoose.Schema;

// An order keeps a snapshot of the products (so later product changes do not
// alter past orders) plus some data about the user who placed it.
const orderSchema = new Schema({
  products: [
    {
      product: { type: Object, required: true },
      quantity: { type: Number, required: true }
    }
  ],
  user: {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User'
    }
  }
});

module.exports = mongoose.model('Order', orderSchema);
