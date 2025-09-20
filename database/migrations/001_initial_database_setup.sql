-- T002 Database Schema Agent - PostgreSQL Environment Setup
-- Phase 1.1: PostgreSQL Environment Configuration
-- This script sets up the pharmaceutical CRM database with required extensions and configurations

-- Database creation with pharmaceutical-specific settings
CREATE DATABASE pharmaflow_db
    WITH OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TEMPLATE = template0;

-- Connect to database
\c pharmaflow_db;

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "hstore";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pg_buffercache";

-- Pharmaceutical-specific configuration
ALTER DATABASE pharmaflow_db SET timezone = 'Asia/Dhaka';
ALTER DATABASE pharmaflow_db SET work_mem = '64MB';
ALTER DATABASE pharmaflow_db SET maintenance_work_mem = '256MB';
ALTER DATABASE pharmaflow_db SET shared_preload_libraries = 'pg_stat_statements';

-- Create database roles for pharmaceutical application
CREATE ROLE pharmaflow_user WITH LOGIN PASSWORD 'secure_password_change_me';
CREATE ROLE pharmaflow_app WITH LOGIN PASSWORD 'app_password_change_me';
CREATE ROLE pharmaflow_readonly WITH LOGIN PASSWORD 'readonly_password_change_me';

-- Grant necessary permissions
GRANT CONNECT ON DATABASE pharmaflow_db TO pharmaflow_user;
GRANT CONNECT ON DATABASE pharmaflow_db TO pharmaflow_app;
GRANT CONNECT ON DATABASE pharmaflow_db TO pharmaflow_readonly;

-- Set up pharmaflow_user as the main owner
ALTER DATABASE pharmaflow_db OWNER TO pharmaflow_user;

-- Grant usage on public schema
GRANT USAGE ON SCHEMA public TO pharmaflow_user;
GRANT USAGE ON SCHEMA public TO pharmaflow_app;
GRANT USAGE ON SCHEMA public TO pharmaflow_readonly;