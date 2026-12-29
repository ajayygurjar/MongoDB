const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const userSchema = new Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  // The cart is embedded in the user; each item references a product.
  cart: {
    items: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: 'Product',
          required: true
        },
        quantity: { type: Number, required: true }
      }
    ]
  }
});

// Instance methods must be regular functions so `this` is the user document.

userSchema.methods.addToCart = function(product) {
  const cartItem = this.cart.items.find(cp => {
    return cp.productId.toString() === product._id.toString();
  });

  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    this.cart.items.push({ productId: product._id, quantity: 1 });
  }
  return this.save();
};

userSchema.methods.removeFromCart = function(productId) {
  this.cart.items = this.cart.items.filter(item => {
    return item.productId.toString() !== productId.toString();
  });
  return this.save();
};

userSchema.methods.clearCart = function() {
  this.cart = { items: [] };
  return this.save();
};

// Returns the cart items with productId populated with the full product.
// Items whose product was deleted populate as null; those are removed from
// the stored cart as well.
userSchema.methods.getCartItems = function() {
  return this.populate('cart.items.productId').then(user => {
    const validItems = user.cart.items.filter(i => i.productId);
    if (validItems.length === user.cart.items.length) {
      return validItems;
    }
    user.cart.items = validItems;
    return user.save().then(() => user.cart.items);
  });
};

module.exports = mongoose.model('User', userSchema);
