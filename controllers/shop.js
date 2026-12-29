const mongoose = require('mongoose');

const Product = require('../models/product');
const Order = require('../models/order');

exports.getProducts = (req, res, next) => {
  Product.find()
    .then(products => {
      res.render('shop/product-list', {
        prods: products,
        pageTitle: 'All Products',
        path: '/products'
      });
    })
    .catch(next);
};

exports.getProduct = (req, res, next) => {
  const prodId = req.params.productId;
  if (!mongoose.isValidObjectId(prodId)) {
    return next(); // falls through to the 404 page
  }
  Product.findById(prodId)
    .then(product => {
      if (!product) {
        return next();
      }
      res.render('shop/product-detail', {
        product: product,
        pageTitle: product.title,
        path: '/products'
      });
    })
    .catch(next);
};

exports.getIndex = (req, res, next) => {
  Product.find()
    .then(products => {
      res.render('shop/index', {
        prods: products,
        pageTitle: 'Shop',
        path: '/'
      });
    })
    .catch(next);
};

exports.getCart = (req, res, next) => {
  req.user
    .getCartItems()
    .then(items => {
      res.render('shop/cart', {
        path: '/cart',
        pageTitle: 'Your Cart',
        products: items
      });
    })
    .catch(next);
};

exports.postCart = (req, res, next) => {
  Product.findById(req.body.productId)
    .then(product => {
      if (!product) {
        return res.redirect('/products');
      }
      return req.user.addToCart(product).then(() => res.redirect('/cart'));
    })
    .catch(next);
};

exports.postCartDeleteProduct = (req, res, next) => {
  req.user
    .removeFromCart(req.body.productId)
    .then(() => res.redirect('/cart'))
    .catch(next);
};

exports.postOrder = (req, res, next) => {
  req.user
    .getCartItems()
    .then(items => {
      if (items.length === 0) {
        return null;
      }
      const products = items.map(i => {
        // toObject() gives the plain product data, so the full product is
        // stored in the order and not just its id.
        return { quantity: i.quantity, product: i.productId.toObject() };
      });
      const order = new Order({
        user: {
          name: req.user.name,
          email: req.user.email,
          userId: req.user
        },
        products: products
      });
      return order.save().then(() => req.user.clearCart());
    })
    .then(() => res.redirect('/orders'))
    .catch(next);
};

exports.getOrders = (req, res, next) => {
  Order.find({ 'user.userId': req.user._id })
    .then(orders => {
      res.render('shop/orders', {
        path: '/orders',
        pageTitle: 'Your Orders',
        orders: orders
      });
    })
    .catch(next);
};
