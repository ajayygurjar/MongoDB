const path = require('path');

const express = require('express');
const mongoose = require('mongoose');

const errorController = require('./controllers/error');
const User = require('./models/user');

const app = express();

app.set('view engine', 'ejs');
app.set('views', 'views');

const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

let defaultUserId;

// Load the (single, default) user for every request. This is a full Mongoose
// document, so its methods (addToCart, ...) are available in the controllers.
app.use((req, res, next) => {
  User.findById(defaultUserId)
    .then(user => {
      req.user = user;
      next();
    })
    .catch(next);
});

app.use('/admin', adminRoutes);
app.use(shopRoutes);

app.use(errorController.get404);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong!');
});

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27018/shop';
const port = process.env.PORT || 3000;

// Mongoose manages the one shared connection behind the scenes.
mongoose
  .connect(uri, { serverSelectionTimeoutMS: 5000 })
  .then(() => User.findOne())
  .then(user => {
    // There is no authentication yet, so create one default user on first start.
    if (user) {
      return user;
    }
    return new User({
      name: 'Max',
      email: 'max@test.com',
      cart: { items: [] }
    }).save();
  })
  .then(user => {
    defaultUserId = user._id;
    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
    });
  })
  .catch(err => {
    console.error('Could not start the app:', err.message);
    console.error('Is MongoDB running? Start it with: npm run db:up');
    process.exit(1);
  });
