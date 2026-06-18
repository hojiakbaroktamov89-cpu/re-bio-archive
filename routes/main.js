const express = require('express');
const router  = express.Router();
const path    = require('path');
const { pool } = require('../db');

// Home
router.get('/', (req, res) => res.sendFile(path.join(__dirname,'../views/index.html')));

// Characters — data from DB
router.get('/characters', (req, res) => res.sendFile(path.join(__dirname,'../views/characters.html')));
router.get('/api/characters', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM characters ORDER BY name');
  res.json(rows);
});

// Films
router.get('/films', (req, res) => res.sendFile(path.join(__dirname,'../views/films.html')));
router.get('/api/films', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM films ORDER BY year');
  res.json(rows);
});

// Animations
router.get('/animations', (req, res) => res.sendFile(path.join(__dirname,'../views/animations.html')));
router.get('/api/animations', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM animations ORDER BY year');
  res.json(rows);
});

// Games
router.get('/games', (req, res) => res.sendFile(path.join(__dirname,'../views/games.html')));
router.get('/api/games', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM games ORDER BY year');
  res.json(rows);
});

// History
router.get('/history', (req, res) => res.sendFile(path.join(__dirname,'../views/history.html')));
router.get('/api/history', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM history_events ORDER BY year, month');
  res.json(rows);
});

module.exports = router;
