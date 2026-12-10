-- TalentBridge Relational MySQL 8+ Database Schema (13 Core Tables)
-- Run in MySQL client: SOURCE backend/docs/schema.mysql.sql;

CREATE DATABASE IF NOT EXISTS talentbridge CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE talentbridge;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN', 'EMPLOYER', 'JOB_SEEKER') NOT NULL DEFAULT 'JOB_SEEKER',
  is_customer BOOLEAN NOT NULL DEFAULT TRUE,
  is_vendor BOOLEAN NOT NULL DEFAULT FALSE,
  active_segment ENUM('CUSTOMER', 'VENDOR', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  status ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  email_verified BOOLEAN NOT NULL DEFAULT TRUE,
  reset_token VARCHAR(191) NULL,
  reset_token_expiry DATETIME NULL,
  avatar_url VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS company_profiles (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  user_id VARCHAR(191) NOT NULL UNIQUE,
  name VARCHAR(191) NOT NULL,
  industry VARCHAR(191) NOT NULL DEFAULT 'Technology',
  location VARCHAR(191) NOT NULL DEFAULT 'Remote',
  website VARCHAR(255) NULL,
  description TEXT NULL,
  logo_url VARCHAR(500) NULL,
  verification_status ENUM('PENDING', 'VERIFIED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_company_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS job_seeker_profiles (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  user_id VARCHAR(191) NOT NULL UNIQUE,
  headline VARCHAR(255) NOT NULL DEFAULT 'Software Developer',
  current_level VARCHAR(120) NOT NULL DEFAULT 'Junior Developer',
  target_level VARCHAR(120) NOT NULL DEFAULT 'Full Stack Developer',
  location VARCHAR(191) NOT NULL DEFAULT 'Remote',
  bio TEXT NULL,
  experience_years INT NOT NULL DEFAULT 1,
  education_level VARCHAR(100) NOT NULL DEFAULT 'BACHELORS',
  education_details TEXT NULL,
  experience_details LONGTEXT NULL,
  projects_details LONGTEXT NULL,
  certifications TEXT NOT NULL,
  portfolio_slug VARCHAR(191) NULL UNIQUE,
  video_intro_url VARCHAR(500) NULL,
  video_intro_duration INT NULL,
  ats_score INT NULL,
  ats_analysis LONGTEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_seeker_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS skills (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS user_skills (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  job_seeker_profile_id VARCHAR(191) NOT NULL,
  skill_id VARCHAR(191) NOT NULL,
  proficiency VARCHAR(60) NOT NULL DEFAULT 'INTERMEDIATE',
  UNIQUE KEY uq_user_skill (job_seeker_profile_id, skill_id),
  CONSTRAINT fk_us_profile FOREIGN KEY (job_seeker_profile_id) REFERENCES job_seeker_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_us_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS jobs (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  company_id VARCHAR(191) NOT NULL,
  title VARCHAR(191) NOT NULL,
  industry VARCHAR(120) NOT NULL DEFAULT 'Software Engineering',
  location VARCHAR(191) NOT NULL,
  work_mode ENUM('REMOTE', 'HYBRID', 'ONSITE') NOT NULL DEFAULT 'HYBRID',
  job_type ENUM('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP') NOT NULL DEFAULT 'FULL_TIME',
  experience_level ENUM('ENTRY', 'MID', 'SENIOR') NOT NULL DEFAULT 'MID',
  min_experience_years INT NOT NULL DEFAULT 1,
  education_required VARCHAR(100) NOT NULL DEFAULT 'BACHELORS',
  salary_min INT NULL,
  salary_max INT NULL,
  currency VARCHAR(16) NOT NULL DEFAULT 'USD',
  description LONGTEXT NOT NULL,
  requirements LONGTEXT NOT NULL,
  benefits LONGTEXT NOT NULL,
  status ENUM('OPEN', 'CLOSED') NOT NULL DEFAULT 'OPEN',
  moderation_status ENUM('PENDING', 'APPROVED', 'REMOVED') NOT NULL DEFAULT 'APPROVED',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_job_company FOREIGN KEY (company_id) REFERENCES company_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS job_skills (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  job_id VARCHAR(191) NOT NULL,
  skill_id VARCHAR(191) NOT NULL,
  required BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_job_skill (job_id, skill_id),
  CONSTRAINT fk_js_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_js_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS resumes (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  user_id VARCHAR(191) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_url VARCHAR(500) NULL,
  extracted_text LONGTEXT NULL,
  ats_score INT NULL,
  ats_analysis LONGTEXT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_resume_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  job_id VARCHAR(191) NOT NULL,
  user_id VARCHAR(191) NOT NULL,
  resume_id VARCHAR(191) NULL,
  cover_letter TEXT NULL,
  status ENUM('APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'ACCEPTED', 'REJECTED') NOT NULL DEFAULT 'APPLIED',
  match_score INT NOT NULL DEFAULT 0,
  match_breakdown TEXT NOT NULL,
  anonymous_mode BOOLEAN NOT NULL DEFAULT FALSE,
  timeline LONGTEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_job_applicant (job_id, user_id),
  CONSTRAINT fk_app_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_app_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS interviews (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  application_id VARCHAR(191) NOT NULL UNIQUE,
  job_id VARCHAR(191) NOT NULL,
  employer_id VARCHAR(191) NOT NULL,
  seeker_id VARCHAR(191) NOT NULL,
  scheduled_at DATETIME NOT NULL,
  duration_minutes INT NOT NULL DEFAULT 45,
  platform VARCHAR(60) NOT NULL DEFAULT 'GOOGLE_MEET',
  meeting_link VARCHAR(500) NOT NULL,
  notes TEXT NULL,
  email_preview TEXT NULL,
  status ENUM('SCHEDULED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_int_app FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
  CONSTRAINT fk_int_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_int_emp FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_int_seeker FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  user_id VARCHAR(191) NOT NULL,
  title VARCHAR(191) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(60) NOT NULL DEFAULT 'SYSTEM',
  link VARCHAR(255) NULL,
  `read` BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS saved_jobs (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  user_id VARCHAR(191) NOT NULL,
  job_id VARCHAR(191) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_saved_job (user_id, job_id),
  CONSTRAINT fk_saved_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS company_reviews (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  company_id VARCHAR(191) NOT NULL,
  user_id VARCHAR(191) NOT NULL,
  rating INT NOT NULL,
  pros TEXT NOT NULL,
  cons TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rev_company FOREIGN KEY (company_id) REFERENCES company_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_rev_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Example Inspection / Analytics Queries for Capstone Review:
-- 1) Ranked candidates for a specific job:
-- SELECT u.name, a.match_score, a.status, a.created_at
-- FROM applications a
-- JOIN users u ON u.id = a.user_id
-- WHERE a.job_id = 'JOB_ID_HERE'
-- ORDER BY a.match_score DESC;
--
-- 2) Most applied open jobs by verified companies:
-- SELECT j.title, c.name AS company, COUNT(a.id) AS total_applications
-- FROM jobs j
-- JOIN company_profiles c ON c.id = j.company_id
-- LEFT JOIN applications a ON a.job_id = j.id
-- WHERE c.verification_status = 'VERIFIED' AND j.status = 'OPEN'
-- GROUP BY j.id, j.title, c.name
-- ORDER BY total_applications DESC;
