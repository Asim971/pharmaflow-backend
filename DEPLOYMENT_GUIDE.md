# T002 Database Schema Agent - Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the T002 Database Schema Agent for pharmaceutical CRM with DGDA compliance in Bangladesh.

## Prerequisites

### System Requirements
- **Operating System**: Ubuntu 20.04+ or compatible Linux distribution
- **PostgreSQL**: Version 15+ (recommended version 16+)
- **Memory**: Minimum 4GB RAM (8GB+ recommended for production)
- **Storage**: Minimum 10GB free space for database and logs
- **Network**: Access to PostgreSQL port 5432

### Required Software
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install PostgreSQL (if not already installed)
sudo apt install postgresql postgresql-contrib postgresql-client

# Install additional tools
sudo apt install git curl wget
```

## Installation Methods

### Method 1: Using Ubuntu APT (Recommended)

```bash
# Install PostgreSQL 16
sudo apt update
sudo apt install postgresql-16 postgresql-client-16 postgresql-contrib-16

# Start and enable PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Set password for postgres user
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'your_secure_password';"
```

### Method 2: Using PostgreSQL Snap (Alternative)

```bash
# Install PostgreSQL snap
sudo snap install postgresql

# Check service status
snap services postgresql

# Access PostgreSQL
sudo snap run postgresql.psql
```

## Database Setup Process

### Step 1: Verify PostgreSQL Installation

```bash
# Check PostgreSQL version
psql --version

# Check if PostgreSQL is running
sudo systemctl status postgresql

# Test connection (may prompt for password)
psql -h localhost -U postgres -c "SELECT version();"
```

### Step 2: Configure PostgreSQL Access

#### Option A: Configure pg_hba.conf for local access
```bash
# Edit PostgreSQL configuration
sudo nano /etc/postgresql/16/main/pg_hba.conf

# Add or modify this line for local connections:
local   all             all                                     md5

# Restart PostgreSQL
sudo systemctl restart postgresql
```

#### Option B: Set up peer authentication
```bash
# Create system user matching PostgreSQL user
sudo createuser -s postgres

# Or use sudo to run commands as postgres user
sudo -u postgres psql
```

### Step 3: Run the T002 Database Setup

```bash
# Navigate to the project directory
cd /path/to/Pharma_App

# Make setup script executable (if not already done)
chmod +x setup_database.sh

# Run the complete setup
./setup_database.sh

# Or run individual steps:
./setup_database.sh check    # Check PostgreSQL connectivity
./setup_database.sh setup    # Create database and users
./setup_database.sh migrate  # Run all migrations
./setup_database.sh verify   # Verify installation
```

## Manual Setup (Alternative)

If the automated script encounters issues, follow these manual steps:

### Step 1: Create Database and Users

```sql
-- Connect as postgres superuser
psql -h localhost -U postgres

-- Create database
CREATE DATABASE pharmaflow_db
    WITH OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TEMPLATE = template0;

-- Create users
CREATE ROLE pharmaflow_user WITH LOGIN PASSWORD 'secure_password_change_me';
CREATE ROLE pharmaflow_app WITH LOGIN PASSWORD 'app_password_change_me';
CREATE ROLE pharmaflow_readonly WITH LOGIN PASSWORD 'readonly_password_change_me';

-- Grant permissions
GRANT CONNECT ON DATABASE pharmaflow_db TO pharmaflow_user;
GRANT CONNECT ON DATABASE pharmaflow_db TO pharmaflow_app;
GRANT CONNECT ON DATABASE pharmaflow_db TO pharmaflow_readonly;

-- Set database owner
ALTER DATABASE pharmaflow_db OWNER TO pharmaflow_user;
```

### Step 2: Run Migrations in Order

```bash
# Connect to the new database
psql -h localhost -U pharmaflow_user -d pharmaflow_db

# Run each migration file in order:
\i database/migrations/002_schema_organization.sql
\i database/migrations/003_pharmaceutical_companies.sql
\i database/migrations/004_user_management.sql
\i database/migrations/005_customer_hierarchy.sql
\i database/migrations/006_dgda_submissions.sql
\i database/migrations/007_audit_infrastructure.sql
\i database/migrations/008_audit_trigger.sql
\i database/migrations/009_advanced_indexing.sql
\i database/migrations/010_data_encryption.sql
\i database/migrations/011_business_functions.sql
\i database/migrations/012_automated_triggers.sql
\i database/migrations/013_validation_tests.sql
\i database/migrations/014_deployment_migration.sql
\i database/migrations/015_final_setup.sql
```

## Verification and Testing

### Step 1: Verify Schema Creation

```sql
-- Connect to the database
psql -h localhost -U pharmaflow_user -d pharmaflow_db

-- List all schemas
\dn

-- Expected schemas: pharma, audit, compliance, reporting, test

-- List tables in pharma schema
\dt pharma.*

-- List tables in compliance schema
\dt compliance.*

-- List tables in audit schema
\dt audit.*
```

### Step 2: Run Validation Tests

```sql
-- Run all validation tests
SELECT * FROM test.run_all_tests();

-- Check specific functions
SELECT compliance.validate_dgda_license('DGDA-ABC123-2024');
SELECT pharma.validate_trade_license('TL-12345678-2024');

-- Test compliance score calculation
SELECT compliance.calculate_compliance_score('00000000-0000-0000-0000-000000000000'::UUID);
```

### Step 3: Verify Security Implementation

```sql
-- Check row-level security policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname IN ('pharma', 'compliance');

-- Check encrypted data storage
SELECT entity_type, field_name, encryption_key_version 
FROM pharma.sensitive_pharma_data 
LIMIT 5;

-- Test audit trail
INSERT INTO pharma.pharmaceutical_companies (company_name, registration_number) 
VALUES ('Test Company', 'REG-TEST-001');

-- Check if audit record was created
SELECT audit_id, action_type, schema_name, table_name 
FROM audit.logged_actions 
WHERE table_name = 'pharmaceutical_companies' 
ORDER BY action_tstamp DESC 
LIMIT 1;
```

## Production Configuration

### Step 1: Security Hardening

```sql
-- Change default passwords
ALTER USER pharmaflow_user PASSWORD 'strong_production_password_123!';
ALTER USER pharmaflow_app PASSWORD 'strong_app_password_456!';
ALTER USER pharmaflow_readonly PASSWORD 'strong_readonly_password_789!';

-- Restrict permissions
REVOKE ALL ON SCHEMA public FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
```

### Step 2: Performance Optimization

```bash
# Edit PostgreSQL configuration
sudo nano /etc/postgresql/16/main/postgresql.conf

# Recommended settings for pharmaceutical CRM:
shared_buffers = 256MB                    # 25% of RAM
effective_cache_size = 1GB                # 75% of RAM
work_mem = 64MB                          # For complex queries
maintenance_work_mem = 256MB             # For maintenance operations
max_connections = 100                    # Adjust based on needs
```

### Step 3: Backup Configuration

```bash
# Create backup directory
sudo mkdir -p /var/backups/pharmaflow

# Set up automated backup script
cat > /usr/local/bin/pharmaflow_backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/pharmaflow"
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -h localhost -U pharmaflow_user -d pharmaflow_db > "$BACKUP_DIR/pharmaflow_backup_$DATE.sql"
# Keep only last 30 days of backups
find $BACKUP_DIR -name "pharmaflow_backup_*.sql" -mtime +30 -delete
EOF

chmod +x /usr/local/bin/pharmaflow_backup.sh

# Set up daily backup cron job
echo "0 2 * * * /usr/local/bin/pharmaflow_backup.sh" | sudo crontab -
```

## Connection Information

### Database Connection Details
- **Database Name**: `pharmaflow_db`
- **Host**: `localhost`
- **Port**: `5432`
- **Main User**: `pharmaflow_user`
- **Application User**: `pharmaflow_app`
- **Read-only User**: `pharmaflow_readonly`

### Connection Strings
```bash
# Main administrative connection
psql -h localhost -U pharmaflow_user -d pharmaflow_db

# Application connection
psql -h localhost -U pharmaflow_app -d pharmaflow_db

# Read-only connection for reporting
psql -h localhost -U pharmaflow_readonly -d pharmaflow_db
```

### Environment Variables for Applications
```bash
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=pharmaflow_db
export DB_USER=pharmaflow_app
export DB_PASSWORD=your_app_password
export DB_SSL_MODE=prefer
```

## Troubleshooting

### Common Issues and Solutions

#### Issue 1: "peer authentication failed"
```bash
# Solution: Configure md5 authentication
sudo nano /etc/postgresql/16/main/pg_hba.conf
# Change 'peer' to 'md5' for local connections
sudo systemctl restart postgresql
```

#### Issue 2: "database does not exist"
```bash
# Solution: Create database manually
sudo -u postgres createdb pharmaflow_db
```

#### Issue 3: "permission denied for schema"
```sql
-- Solution: Grant proper permissions
GRANT USAGE ON SCHEMA pharma TO pharmaflow_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA pharma TO pharmaflow_app;
```

#### Issue 4: Migration fails with constraint errors
```sql
-- Solution: Check data integrity and fix constraints
SELECT conname, contype FROM pg_constraint WHERE connamespace::regnamespace::text = 'pharma';
```

### Log Files
- **PostgreSQL logs**: `/var/log/postgresql/postgresql-16-main.log`
- **System logs**: `journalctl -u postgresql`
- **Application logs**: Check application-specific log directories

## Monitoring and Maintenance

### Database Health Checks
```sql
-- System health check
SELECT check_system_health();

-- Database integrity check
SELECT validate_database_integrity();

-- Performance monitoring
SELECT * FROM pg_stat_activity WHERE datname = 'pharmaflow_db';
```

### Regular Maintenance Tasks
```bash
# Weekly database maintenance
psql -h localhost -U pharmaflow_user -d pharmaflow_db -c "ANALYZE;"
psql -h localhost -U pharmaflow_user -d pharmaflow_db -c "VACUUM ANALYZE;"

# Monthly partition maintenance
psql -h localhost -U pharmaflow_user -d pharmaflow_db -c "SELECT audit.maintain_partitions();"
```

## Success Criteria

✅ **Database Setup**: pharmaflow_db created with proper schemas
✅ **User Management**: All three user roles created with appropriate permissions
✅ **Schema Creation**: 50+ tables created across pharma, audit, compliance schemas
✅ **Audit Trail**: Comprehensive logging enabled on all tables
✅ **Security**: RLS policies and encryption implemented
✅ **Performance**: Advanced indexing for <2 second query response
✅ **DGDA Compliance**: All regulatory requirements properly structured
✅ **Testing**: All validation tests passing
✅ **Business Logic**: Pharmaceutical-specific functions working correctly

## Support and Documentation

For issues or questions:
1. Check the troubleshooting section above
2. Review PostgreSQL documentation: https://www.postgresql.org/docs/
3. Check application logs and database logs
4. Run validation tests to identify specific issues

---

*This deployment guide ensures successful implementation of the T002 Database Schema Agent for Bangladesh's pharmaceutical industry with complete DGDA compliance.*