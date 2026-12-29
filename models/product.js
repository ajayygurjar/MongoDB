const { ObjectId } = require('mongodb');
const getDb = require('../util/database').getDb;

class Product {
  constructor(title, price, description, imageUrl, id, userId) {
    this.title = title;
    this.price = price;
    this.description = description;
    this.imageUrl = imageUrl;
    // Only build an ObjectId when an id was passed, otherwise save() would
    // always take the "update" branch.
    this._id = id ? new ObjectId(id) : null;
    this.userId = userId;
  }

  save() {
    const db = getDb();
    if (this._id) {
      // Update the existing product ($set describes the change, it does not replace)
      const { _id, ...fields } = this;
      return db.collection('products').updateOne({ _id }, { $set: fields });
    }
    const { _id, ...doc } = this; // let MongoDB generate the _id
    return db.collection('products').insertOne(doc);
  }

  static fetchAll() {
    // find() returns a cursor; toArray() is fine for a small collection.
    return getDb().collection('products').find().toArray();
  }

  static findById(prodId) {
    if (!ObjectId.isValid(prodId)) {
      return Promise.resolve(null);
    }
    return getDb()
      .collection('products')
      .find({ _id: new ObjectId(prodId) })
      .next();
  }

  static deleteById(prodId) {
    return getDb()
      .collection('products')
      .deleteOne({ _id: new ObjectId(prodId) });
  }
}

module.exports = Product;
