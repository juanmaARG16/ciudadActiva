-- ============================================================
-- CiudadActiva - SQL para ejecutar en MySQL 8+
-- Ejecuta todo esto ANTES de correr la aplicacion
-- ============================================================

-- Recomendado para soporte completo de tildes/emoji.
SET NAMES utf8mb4;

-- 1. Tabla de perfiles
-- Nota: en Supabase este id referencia auth.users(id). En MySQL se deja
-- como PK local para que puedas integrarlo con tu sistema de autenticacion.
CREATE TABLE IF NOT EXISTS profiles (
  id CHAR(36) PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  city VARCHAR(150) NOT NULL,
  province VARCHAR(150) NOT NULL DEFAULT 'Buenos Aires',
  role ENUM('citizen', 'official', 'admin') NOT NULL DEFAULT 'citizen',
  avatar_url TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_profiles_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabla de reclamos
CREATE TABLE IF NOT EXISTS claims (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category ENUM('bache', 'luminaria', 'basura', 'inundacion', 'arbolado', 'transporte', 'seguridad', 'otro') NOT NULL,
  status ENUM('pendiente', 'en_proceso', 'resuelto', 'rechazado') NOT NULL DEFAULT 'pendiente',
  city VARCHAR(150) NOT NULL,
  province VARCHAR(150) NOT NULL DEFAULT 'Buenos Aires',
  address VARCHAR(255),
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  image_url TEXT,
  votes INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_claims_user_id FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabla de respuestas
CREATE TABLE IF NOT EXISTS responses (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  claim_id CHAR(36) NOT NULL,
  official_id CHAR(36) NOT NULL,
  message TEXT NOT NULL,
  new_status ENUM('pendiente', 'en_proceso', 'resuelto', 'rechazado') NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_responses_claim_id FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE,
  CONSTRAINT fk_responses_official_id FOREIGN KEY (official_id) REFERENCES profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabla de votos
CREATE TABLE IF NOT EXISTS claim_votes (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  claim_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_claim_votes_claim_user (claim_id, user_id),
  CONSTRAINT fk_claim_votes_claim_id FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE,
  CONSTRAINT fk_claim_votes_user_id FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;