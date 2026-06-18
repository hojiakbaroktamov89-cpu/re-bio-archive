const express  = require('express');
const router   = express.Router();
const path     = require('path');
const { pool } = require('../db');

function auth(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  res.redirect('/admin/login');
}

// Login page
router.get('/login', (req, res) => {
  if (req.session.isAdmin) return res.redirect('/admin/dashboard');
  res.sendFile(path.join(__dirname,'../views/admin-login.html'));
});

// Login POST
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const U = process.env.ADMIN_USERNAME || 'admin';
  const P = process.env.ADMIN_PASSWORD || 'admin';
  if (username === U && password === P) {
    req.session.isAdmin = true;
    return res.json({ success: true, redirect: '/admin/dashboard' });
  }
  res.status(401).json({ success: false, error: "Noto'g'ri ma'lumotlar!" });
});

// Dashboard page
router.get('/dashboard', auth, (req, res) =>
  res.sendFile(path.join(__dirname,'../views/admin-dashboard.html')));

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// ====== CHARACTERS CRUD ======
router.get('/data/characters', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM characters ORDER BY name');
  res.json(rows);
});
router.post('/data/characters', auth, async (req, res) => {
  const { name, type, first_game, description, abilities, status, image_url } = req.body;
  const [r] = await pool.query(
    'INSERT INTO characters (name,type,first_game,description,abilities,status,image_url) VALUES (?,?,?,?,?,?,?)',
    [name, type, first_game, description, abilities, status, image_url]
  );
  res.json({ success: true, id: r.insertId });
});
router.put('/data/characters/:id', auth, async (req, res) => {
  const { name, type, first_game, description, abilities, status, image_url } = req.body;
  await pool.query(
    'UPDATE characters SET name=?,type=?,first_game=?,description=?,abilities=?,status=?,image_url=? WHERE id=?',
    [name, type, first_game, description, abilities, status, image_url, req.params.id]
  );
  res.json({ success: true });
});
router.delete('/data/characters/:id', auth, async (req, res) => {
  await pool.query('DELETE FROM characters WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

// ====== FILMS CRUD ======
router.get('/data/films', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM films ORDER BY year');
  res.json(rows);
});
router.post('/data/films', auth, async (req, res) => {
  const { title, type, year, director, description, rating, image_url } = req.body;
  const [r] = await pool.query(
    'INSERT INTO films (title,type,year,director,description,rating,image_url) VALUES (?,?,?,?,?,?,?)',
    [title, type, year, director, description, rating, image_url]
  );
  res.json({ success: true, id: r.insertId });
});
router.put('/data/films/:id', auth, async (req, res) => {
  const { title, type, year, director, description, rating, image_url } = req.body;
  await pool.query(
    'UPDATE films SET title=?,type=?,year=?,director=?,description=?,rating=?,image_url=? WHERE id=?',
    [title, type, year, director, description, rating, image_url, req.params.id]
  );
  res.json({ success: true });
});
router.delete('/data/films/:id', auth, async (req, res) => {
  await pool.query('DELETE FROM films WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

// ====== GAMES CRUD ======
router.get('/data/games', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM games ORDER BY year');
  res.json(rows);
});
router.post('/data/games', auth, async (req, res) => {
  const { title, part_number, year, platform, description, is_remake, image_url } = req.body;
  const [r] = await pool.query(
    'INSERT INTO games (title,part_number,year,platform,description,is_remake,image_url) VALUES (?,?,?,?,?,?,?)',
    [title, part_number, year, platform, description, is_remake ? 1 : 0, image_url]
  );
  res.json({ success: true, id: r.insertId });
});
router.put('/data/games/:id', auth, async (req, res) => {
  const { title, part_number, year, platform, description, is_remake, image_url } = req.body;
  await pool.query(
    'UPDATE games SET title=?,part_number=?,year=?,platform=?,description=?,is_remake=?,image_url=? WHERE id=?',
    [title, part_number, year, platform, description, is_remake ? 1 : 0, image_url, req.params.id]
  );
  res.json({ success: true });
});
router.delete('/data/games/:id', auth, async (req, res) => {
  await pool.query('DELETE FROM games WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

// ====== ANIMATIONS CRUD ======
router.get('/data/animations', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM animations ORDER BY year');
  res.json(rows);
});
router.post('/data/animations', auth, async (req, res) => {
  const { title, type, year, description, image_url } = req.body;
  const [r] = await pool.query(
    'INSERT INTO animations (title,type,year,description,image_url) VALUES (?,?,?,?,?)',
    [title, type, year, description, image_url]
  );
  res.json({ success: true, id: r.insertId });
});
router.put('/data/animations/:id', auth, async (req, res) => {
  const { title, type, year, description, image_url } = req.body;
  await pool.query(
    'UPDATE animations SET title=?,type=?,year=?,description=?,image_url=? WHERE id=?',
    [title, type, year, description, image_url, req.params.id]
  );
  res.json({ success: true });
});
router.delete('/data/animations/:id', auth, async (req, res) => {
  await pool.query('DELETE FROM animations WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

// ====== HISTORY CRUD ======
router.get('/data/history', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM history_events ORDER BY year,month');
  res.json(rows);
});
router.post('/data/history', auth, async (req, res) => {
  const { year, month, title, description, category } = req.body;
  const [r] = await pool.query(
    'INSERT INTO history_events (year,month,title,description,category) VALUES (?,?,?,?,?)',
    [year, month||null, title, description, category]
  );
  res.json({ success: true, id: r.insertId });
});
router.put('/data/history/:id', auth, async (req, res) => {
  const { year, month, title, description, category } = req.body;
  await pool.query(
    'UPDATE history_events SET year=?,month=?,title=?,description=?,category=? WHERE id=?',
    [year, month||null, title, description, category, req.params.id]
  );
  res.json({ success: true });
});
router.delete('/data/history/:id', auth, async (req, res) => {
  await pool.query('DELETE FROM history_events WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

module.exports = router;
