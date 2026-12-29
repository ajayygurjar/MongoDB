const path = require('path');

const express = require('express');

const errorController = require('./controllers/error');
const mongoConnect = require('./util/database').mongoConnect;
const User = require('./models/user');

const app = express();

app.set('view engine', 'ejs');
app.set('views', 'views');

const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

let defaultUserId;

// Load the (single, default) user for every request and store a real User
// object on the request, so the model methods (addToCart, ...) are available.
app.use((req, res, next) => {
  User.findById(defaultUserId)
    .then(user => {
      req.user = new User(user.name, user.email, user.cart, user._id);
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

const port = process.env.PORT || 3000;

mongoConnect()
  .then(() => User.findOrCreateDefault())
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
