const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || 'admin',
  password: process.env.DB_PASSWORD || 'admin',
  database: process.env.DB_NAME     || 're_archive',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
});

async function initDB() {
  const conn = await pool.getConnection();
  try {
    // Characters table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS characters (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        name        VARCHAR(100) NOT NULL,
        type        ENUM('hero','villain','neutral','bow') DEFAULT 'hero',
        first_game  VARCHAR(100),
        description TEXT,
        abilities   TEXT,
        status      ENUM('alive','dead','unknown') DEFAULT 'alive',
        image_url   VARCHAR(255),
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // Films table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS films (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        title       VARCHAR(150) NOT NULL,
        type        ENUM('film','serial') DEFAULT 'film',
        year        YEAR,
        director    VARCHAR(100),
        description TEXT,
        rating      DECIMAL(3,1) DEFAULT 0.0,
        image_url   VARCHAR(255),
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // Animations table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS animations (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        title       VARCHAR(150) NOT NULL,
        type        ENUM('cg_film','anime','series') DEFAULT 'cg_film',
        year        YEAR,
        description TEXT,
        image_url   VARCHAR(255),
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // Games table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS games (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        title       VARCHAR(150) NOT NULL,
        part_number INT,
        year        YEAR,
        platform    VARCHAR(100),
        description TEXT,
        is_remake   TINYINT(1) DEFAULT 0,
        image_url   VARCHAR(255),
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // History events table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS history_events (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        year        INT NOT NULL,
        month       INT,
        title       VARCHAR(200) NOT NULL,
        description TEXT,
        category    ENUM('umbrella','outbreak','character','game_event','other') DEFAULT 'other',
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // Seed only if empty
    const [rows] = await conn.query('SELECT COUNT(*) as cnt FROM characters');
    if (rows[0].cnt === 0) {

      // Characters seed
      const chars = [
        ['Leon S. Kennedy',  'hero',    'Resident Evil 2', 'Raccoon Citydagi sobiq politsiyachi, hozir federal agent.', 'Jang sanati, qurol ishlatish, taktik fikrlash', 'alive'],
        ['Claire Redfield',  'hero',    'Resident Evil 2', 'Chris Redfield singlisi. Raccoon Citydan omon qolgan.',     'Motosikl haydash, qurol, tibbiy yordam',          'alive'],
        ['Jill Valentine',   'hero',    'Resident Evil 1', 'S.T.A.R.S. Alpha jamoasi azosi. RE 1 va RE 3 bosh qahramoni.', 'Bombalar zararsizlantirish, kuchli jangchi',  'alive'],
        ['Chris Redfield',   'hero',    'Resident Evil 1', 'S.T.A.R.S. Alpha yetakchisi. BSAA asoschisi.',              'Kuchli jismoniy tuzilma, qurol ustasi',            'alive'],
        ['Albert Wesker',    'villain', 'Resident Evil 1', 'S.T.A.R.S. yashirin xoini. Umbrella maxfiy agenti.',        'Super kuch, tezlik, Uroboros virusi',              'dead' ],
        ['Ada Wong',         'neutral', 'Resident Evil 2', 'Sirli josus. Leon bilan murakkab munosabat.',                'Josuslik, akrobatika, qurol',                      'alive'],
      ];
      for (const c of chars) {
        await conn.query(
          'INSERT INTO characters (name,type,first_game,description,abilities,status) VALUES (?,?,?,?,?,?)',
          c
        );
      }

      // Games seed
      const games = [
        ['Resident Evil',          1, 1996, 'PlayStation, PC',        'Spencer Mansionda dahshatli hodisalar. S.T.A.R.S. jamoasi.', 0],
        ['Resident Evil 2',        2, 1998, 'PlayStation, PC',        'Raccoon Citydagi Leon va Clairening omon qolish kurashi.',   0],
        ['Resident Evil 3: Nemesis',3,1999, 'PlayStation, PC',        'Jill Valentine Raccoon Citydan qochishga harakat qiladi.',   0],
        ['Resident Evil 4',        4, 2005, 'GameCube, PS2',          'Leon prezident qizini qutqaradi. Las Plagas virusi.',        0],
        ['Resident Evil 5',        5, 2009, 'PS3, Xbox 360',          'Chris Redfield Afrikada bioterrorga qarshi kurashadi.',      0],
        ['Resident Evil 6',        6, 2012, 'PS3, Xbox 360',          'Leon, Chris va Jake uch parallel syujet liniyasida.',        0],
        ['Resident Evil 7: Biohazard',7,2017,'PS4, Xbox One, PC',     'Ethan Winters xotinini izlab dahshatli uyga kiradi.',       0],
        ['Resident Evil 2 Remake', 2, 2019, 'PS4, Xbox One, PC',      'RE 2 ning zamonaviy remeyki. Eng yuqori baho.',             1],
        ['Resident Evil Village',  8, 2021, 'PS5, Xbox Series, PC',   'Ethan Winters yana dahshatli voqealarga duch keladi.',      0],
      ];
      for (const g of games) {
        await conn.query(
          'INSERT INTO games (title,part_number,year,platform,description,is_remake) VALUES (?,?,?,?,?,?)',
          g
        );
      }

      // Films seed
      const films = [
        ['Resident Evil',                    'film', 2002, 'Paul W.S. Anderson', 'Umbrella Corporation maxfiy laboratoriyasi falajlanadi.',    6.7],
        ['Resident Evil: Apocalypse',        'film', 2004, 'Alexander Witt',     'Raccoon Citydan qochish. Nemesis bilan toqunashuv.',         5.8],
        ['Resident Evil: Extinction',        'film', 2007, 'Russell Mulcahy',    'Virus butun dunyoga tarqalgan. Sahro janglari.',             5.9],
        ['Resident Evil: Afterlife',         'film', 2010, 'Paul W.S. Anderson', 'Alice Umbrella markaziga hujum uyushtiradi.',                5.9],
        ['Resident Evil: Retribution',       'film', 2012, 'Paul W.S. Anderson', 'Alice simulyatsiya muhitida kurashadi.',                     5.4],
        ['Resident Evil: The Final Chapter', 'film', 2016, 'Paul W.S. Anderson', 'Alice Raccoon Cityga qaytadi. Yakuniy hisob-kitob.',         5.5],
      ];
      for (const f of films) {
        await conn.query(
          'INSERT INTO films (title,type,year,director,description,rating) VALUES (?,?,?,?,?,?)',
          f
        );
      }

      // Animations seed
      const anims = [
        ['Resident Evil: Degeneration',  'cg_film', 2008, 'Leon va Claire aeroportdagi G-virus tarqalishiga qarshi kurashadi.'],
        ['Resident Evil: Damnation',     'cg_film', 2012, 'Leon Sharqiy Yevropada Las Plagas bilan zararlangan mamlakatda kurashadi.'],
        ['Resident Evil: Vendetta',      'cg_film', 2017, 'Chris, Leon va Rebecca yangi bio-qurol savdogarga qarshi birlashadi.'],
        ['Resident Evil: Infinite Darkness', 'series', 2021, 'Leon va Claire Xitoy bilan boglik yashirin operatsiyani fosh qiladi.'],
      ];
      for (const a of anims) {
        await conn.query(
          'INSERT INTO animations (title,type,year,description) VALUES (?,?,?,?)',
          a
        );
      }

      // History seed
      const hist = [
        [1968, null, 'Umbrella Corporation tashkil etildi',  'Oswell E. Spencer, Edward Ashford va James Marcus tomonidan asos solingan.', 'umbrella'],
        [1978, null, 'Progenitor virusi kashf etilindi',     'Afrikada topilgan Progenitor guli asosida birinchi virus yaratildi.',        'umbrella'],
        [1988, null, 'T-virus yaratildi',                    'James Marcus T-virusni ishlab chiqdi. Ilk zombie sinovlari boshlandi.',       'umbrella'],
        [1998, 7,    'Spencer Mansion hodisasi',             'S.T.A.R.S. Alpha jamoasi Arklay toglariga yuborildi. T-virus tarqaldi.',     'outbreak'],
        [1998, 9,    'Raccoon City falokati',                'T-virus butun shaharga tarqaldi. 100000 dan ortiq aholi zombiga aylandi.',   'outbreak'],
        [1998, 9,    'Raccoon City yoq qilindi',             'AQSh hukumati shaharga yadro zarbasi berdi. Virus toxtatildi.',             'outbreak'],
        [2004, null, 'Las Plagas kashf etildi',              'Leon Ispaniyada prezident qizini qutqarib Las Plagas parazitini aniqladi.', 'game_event'],
        [2009, null, 'Uroboros virusi',                      'Wesker Afrikada Uroboros virusini sinovdan otkazdi. Chris uni yoq qildi.',  'character'],
        [2021, null, 'Miranda hodisasi',                     'Ethan Winters Sharqiy Yevropa qishlogida Rose uchun kurashdi.',             'game_event'],
      ];
      for (const h of hist) {
        await conn.query(
          'INSERT INTO history_events (year,month,title,description,category) VALUES (?,?,?,?,?)',
          h
        );
      }

      console.log('✅ Seed data inserted');
    }

    console.log('✅ Database initialized');
  } finally {
    conn.release();
  }
}

module.exports = { pool, initDB };
