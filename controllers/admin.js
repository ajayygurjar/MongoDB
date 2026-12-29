const mongoose = require('mongoose');

const Product = require('../models/product');

exports.getAddProduct = (req, res, next) => {
  res.render('admin/edit-product', {
    pageTitle: 'Add Product',
    path: '/admin/add-product',
    editing: false
  });
};

exports.postAddProduct = (req, res, next) => {
  const { title, imageUrl, price, description } = req.body;
  const product = new Product({
    title: title,
    price: price,
    description: description,
    imageUrl: imageUrl,
    userId: req.user // Mongoose picks the _id from the user document
  });
  product
    .save()
    .then(() => res.redirect('/admin/products'))
    .catch(next);
};

exports.getEditProduct = (req, res, next) => {
  const editMode = req.query.edit;
  const prodId = req.params.productId;
  if (!editMode || !mongoose.isValidObjectId(prodId)) {
    return res.redirect('/');
  }
  Product.findById(prodId)
    .then(product => {
      if (!product) {
        return res.redirect('/');
      }
      res.render('admin/edit-product', {
        pageTitle: 'Edit Product',
        path: '/admin/edit-product',
        editing: editMode,
        product: product
      });
    })
    .catch(next);
};

exports.postEditProduct = (req, res, next) => {
  const { productId, title, imageUrl, price, description } = req.body;

  Product.findById(productId)
    .then(product => {
      if (!product) {
        return res.redirect('/admin/products');
      }
      // Changing fields on a fetched document and calling save() updates it.
      product.title = title;
      product.price = price;
      product.description = description;
      product.imageUrl = imageUrl;
      return product.save().then(() => res.redirect('/admin/products'));
    })
    .catch(next);
};

exports.getProducts = (req, res, next) => {
  Product.find()
    // .select('title price -_id')
    // .populate('userId', 'name')
    .then(products => {
      res.render('admin/products', {
        prods: products,
        pageTitle: 'Admin Products',
        path: '/admin/products'
      });
    })
    .catch(next);
};

exports.postDeleteProduct = (req, res, next) => {
  Product.findByIdAndDelete(req.body.productId)
    .then(() => res.redirect('/admin/products'))
    .catch(next);
};
