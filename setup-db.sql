-- Run this in MySQL before starting the app
CREATE DATABASE IF NOT EXISTS re_archive CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'admin'@'localhost' IDENTIFIED BY 'admin';
GRANT ALL PRIVILEGES ON re_archive.* TO 'admin'@'localhost';
FLUSH PRIVILEGES;
SELECT 'Database ready!' as status;
