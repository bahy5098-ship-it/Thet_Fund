-- THET Connect — Prototype Database Schema (MySQL)
-- Demonstration schema only. No real THET Fund data.

CREATE DATABASE IF NOT EXISTS thet_connect;
USE thet_connect;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS placements;
DROP TABLE IF EXISTS opportunity_skills;
DROP TABLE IF EXISTS intern_skills;
DROP TABLE IF EXISTS opportunities;
DROP TABLE IF EXISTS interns;
DROP TABLE IF EXISTS skills;
DROP TABLE IF EXISTS institutions;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','officer','institution','intern') NOT NULL DEFAULT 'intern',
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  last_login DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE institutions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  type ENUM('University','College','TVET Institution','Training Centre','Other') NOT NULL,
  location VARCHAR(150),
  contact_person VARCHAR(150),
  email VARCHAR(150),
  phone VARCHAR(50),
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  category ENUM('Technology','Business','Technical') NOT NULL
);

CREATE TABLE interns (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(50),
  institution_id INT NULL,
  programme VARCHAR(150),
  academic_level VARCHAR(100),
  gender ENUM('Male','Female','Other') DEFAULT 'Other',
  status ENUM('Registered','Pending Placement','Placed','Active','Completed','Cancelled') NOT NULL DEFAULT 'Registered',
  start_date DATE NULL,
  end_date DATE NULL,
  placement_organisation VARCHAR(150) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE SET NULL
);

CREATE TABLE intern_skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  intern_id INT NOT NULL,
  skill_id INT NOT NULL,
  FOREIGN KEY (intern_id) REFERENCES interns(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
  UNIQUE KEY uniq_intern_skill (intern_id, skill_id)
);

CREATE TABLE opportunities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  organisation VARCHAR(150) NOT NULL,
  sector VARCHAR(100),
  description TEXT,
  location VARCHAR(150),
  positions INT DEFAULT 1,
  start_date DATE NULL,
  end_date DATE NULL,
  deadline DATE NULL,
  status ENUM('Open','Closing Soon','Closed','Filled') NOT NULL DEFAULT 'Open',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE opportunity_skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  opportunity_id INT NOT NULL,
  skill_id INT NOT NULL,
  FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
  UNIQUE KEY uniq_opportunity_skill (opportunity_id, skill_id)
);

CREATE TABLE placements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  intern_id INT NOT NULL,
  opportunity_id INT NOT NULL,
  supervisor VARCHAR(150),
  start_date DATE NULL,
  end_date DATE NULL,
  status ENUM('Pending','Approved','Active','Completed','Cancelled') NOT NULL DEFAULT 'Pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (intern_id) REFERENCES interns(id) ON DELETE CASCADE,
  FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE
);

SET FOREIGN_KEY_CHECKS = 1;
