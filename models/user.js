const { ObjectId } = require('mongodb');
const getDb = require('../util/database').getDb;

class User {
  constructor(username, email, cart, id) {
    this.name = username;
    this.email = email;
    this.cart = cart && cart.items ? cart : { items: [] }; // {items: [{productId, quantity}]}
    this._id = id;
  }

  save() {
    const { _id, ...doc } = this;
    return getDb()
      .collection('users')
      .insertOne(doc)
      .then(result => {
        this._id = result.insertedId;
        return result;
      });
  }

  // Overwrites the embedded cart document of this user.
  saveCart(items) {
    this.cart = { items };
    return getDb()
      .collection('users')
      .updateOne({ _id: new ObjectId(this._id) }, { $set: { cart: this.cart } });
  }

  addToCart(product) {
    const cartProductIndex = this.cart.items.findIndex(cp => {
      return cp.productId.toString() === product._id.toString();
    });
    const updatedCartItems = this.cart.items.map(i => ({ ...i }));

    if (cartProductIndex >= 0) {
      updatedCartItems[cartProductIndex].quantity += 1;
    } else {
      // Only a reference + quantity is stored, not the whole product.
      updatedCartItems.push({
        productId: new ObjectId(product._id),
        quantity: 1
      });
    }
    return this.saveCart(updatedCartItems);
  }

  // Returns the cart items merged with the live product data.
  getCart() {
    const productIds = this.cart.items.map(i => i.productId);
    return getDb()
      .collection('products')
      .find({ _id: { $in: productIds } })
      .toArray()
      .then(products => {
        const cartProducts = products.map(p => {
          return {
            ...p,
            quantity: this.cart.items.find(i => {
              return i.productId.toString() === p._id.toString();
            }).quantity
          };
        });
        // Challenge from the "Removing Deleted Items From the Cart" lecture:
        // if a product in the cart was deleted from the products collection,
        // drop it from the stored cart as well.
        if (products.length === this.cart.items.length) {
          return cartProducts;
        }
        const existingIds = products.map(p => p._id.toString());
        const cleanedItems = this.cart.items.filter(i =>
          existingIds.includes(i.productId.toString())
        );
        return this.saveCart(cleanedItems).then(() => cartProducts);
      });
  }

  deleteItemFromCart(productId) {
    const updatedCartItems = this.cart.items.filter(item => {
      return item.productId.toString() !== productId.toString();
    });
    return this.saveCart(updatedCartItems);
  }

  // Orders live in their own collection and hold a snapshot of the products
  // plus some embedded user data.
  addOrder() {
    const db = getDb();
    return this.getCart()
      .then(products => {
        if (products.length === 0) {
          return null;
        }
        const order = {
          items: products,
          user: {
            _id: new ObjectId(this._id),
            name: this.name,
            email: this.email
          }
        };
        return db.collection('orders').insertOne(order);
      })
      .then(() => this.saveCart([]));
  }

  getOrders() {
    return getDb()
      .collection('orders')
      .find({ 'user._id': new ObjectId(this._id) })
      .toArray();
  }

  static findById(userId) {
    return getDb()
      .collection('users')
      .findOne({ _id: new ObjectId(userId) });
  }

  // There is no authentication in this module, so the app works with one
  // default user. Create it on first start instead of adding it by hand in Compass.
  static findOrCreateDefault() {
    return getDb()
      .collection('users')
      .findOne()
      .then(user => {
        if (user) {
          return user;
        }
        const newUser = new User('Max', 'max@test.com', { items: [] });
        return newUser.save().then(() => newUser);
      });
  }
}

module.exports = User;
