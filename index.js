
const express = require("express");
const mongoose = require("mongoose");
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const cookieParser = require('cookie-parser');
const expressLayouts = require('express-ejs-layouts');
const adminRoutes = require('./routes/adminRoutes');
const cashierRoutes = require('./routes/cashierRoutes');
const session = require('express-session');
require('dotenv').config();



const app = express();


app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());


app.use(session({
  secret: 'pos_secret_key', // change in production
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 1 * 60 * 60 * 1000 }
}));

app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});





app.set('view engine', 'ejs');
app.use(expressLayouts); // use layouts
app.set('layout', 'layouts/layout'); // default layout file

app.use('/admin', adminRoutes);
app.use('/cashier', cashierRoutes);
app.use('/auth', authRoutes);
app.get('/', (req, res) => {
  res.redirect('/auth/login'); 
});




//function call for DB connection
connectDB()
  .then(() => {
    console.log("MongoDB connected");

   

    app.listen(process.env.PORT || 3000, () => {
      console.log(`Server running at http://localhost:${process.env.PORT || 3000}`);
    });

  
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err);
  });





