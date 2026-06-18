require('dotenv').config();
const express  = require('express');
const session  = require('express-session');
const helmet   = require('helmet');
const compression = require('compression');
const path     = require('path');
const { initDB } = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 're-secret-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

app.use('/',      require('./routes/main'));
app.use('/api',   require('./routes/api'));
app.use('/admin', require('./routes/admin'));

// Start
initDB().then(() => {
  app.listen(PORT, () => console.log(`🩸 B.I.O. Archive on http://localhost:${PORT}`));
}).catch(err => {
  console.error('DB error:', err.message);
  process.exit(1);
});
