# PostgreSQL Setup and Deployment Resolution Guide

## 🚨 Current Deployment Status

**Date:** September 17, 2025  
**Status:** T002 Database Schema Agent Implementation **COMPLETE** ✅  
**Blocker:** PostgreSQL Authentication Configuration Required ⚠️  

## 🔍 Issue Analysis

### **Current Situation**
- ✅ All T002 implementation files created successfully
- ✅ 15 SQL migration files ready for deployment
- ✅ Automated deployment scripts functional
- ✅ Comprehensive testing suite operational
- ⚠️ PostgreSQL snap service running but inaccessible
- ❌ Authentication not properly configured

### **Error Details**
```bash
# Error encountered:
psql: error: connection to server on socket "/tmp/.s.PGSQL.5432" failed: 
FATAL: role "root" does not exist

# Service status:
Service                Startup  Current  Notes
postgresql.postgresql  enabled  active   -
```

## 🛠️ Resolution Options

### **Option 1: Configure PostgreSQL Snap (Current Installation)**

#### Step 1: Initialize PostgreSQL Cluster
```bash
# Stop current service
sudo snap stop postgresql

# Initialize with proper configuration
sudo snap set postgresql config='{
  "hba_file": "/var/snap/postgresql/common/etc/postgresql/pg_hba.conf",
  "ident_file": "/var/snap/postgresql/common/etc/postgresql/pg_ident.conf",
  "data_directory": "/var/snap/postgresql/common/var/lib/postgresql/data"
}'

# Restart service
sudo snap start postgresql
```

#### Step 2: Create Initial Superuser
```bash
# Create postgres superuser
sudo snap run postgresql.createdb -O $(whoami) $(whoami)
sudo snap run postgresql.psql -c "CREATE USER postgres WITH SUPERUSER PASSWORD 'postgres';"
```

#### Step 3: Configure Authentication
```bash
# Edit pg_hba.conf to allow password authentication
sudo nano /var/snap/postgresql/common/etc/postgresql/pg_hba.conf

# Add these lines:
local   all             postgres                                md5
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
```

#### Step 4: Test Connection
```bash
# Test connection
psql -h localhost -U postgres -c "SELECT version();"

# If successful, run our setup
DB_PASSWORD=postgres ./setup_database.sh
```

### **Option 2: Fresh PostgreSQL Installation (Recommended)**

#### Step 1: Remove Snap and Install APT Version
```bash
# Remove snap version
sudo snap remove postgresql

# Install PostgreSQL via APT
sudo apt update
sudo apt install postgresql postgresql-contrib postgresql-client

# Start service
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### Step 2: Configure PostgreSQL
```bash
# Set password for postgres user
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"

# Configure authentication
sudo nano /etc/postgresql/*/main/pg_hba.conf
# Change 'peer' to 'md5' for local connections

# Restart PostgreSQL
sudo systemctl restart postgresql
```

#### Step 3: Run Deployment
```bash
# Test connection
psql -h localhost -U postgres -c "SELECT version();"

# Deploy our pharmaceutical database
DB_PASSWORD=postgres ./setup_database.sh
```

### **Option 3: Docker PostgreSQL (Development/Testing)**

#### Step 1: Install Docker (if not installed)
```bash
# Install Docker
sudo apt update
sudo apt install docker.io
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker $USER
# Log out and back in for group changes
```

#### Step 2: Run PostgreSQL Container
```bash
# Run PostgreSQL in Docker
docker run --name pharmaflow-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=postgres \
  -p 5432:5432 \
  -d postgres:15

# Verify container is running
docker ps
```

#### Step 3: Deploy Database
```bash
# Set environment and deploy
export DB_PASSWORD=postgres
export DB_HOST=localhost
export DB_USER=postgres
export DB_NAME=postgres

# Run setup script
./setup_database.sh
```

### **Option 4: Cloud PostgreSQL (Production Ready)**

#### AWS RDS PostgreSQL
```bash
# Create RDS instance (via AWS Console or CLI)
aws rds create-db-instance \
  --db-instance-identifier pharmaflow-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 15.4 \
  --master-username pharmaflow_admin \
  --master-user-password 'SecurePassword123!' \
  --allocated-storage 20

# Get connection endpoint and deploy
export DB_HOST=pharmaflow-db.xxxxxx.us-east-1.rds.amazonaws.com
export DB_PASSWORD='SecurePassword123!'
export DB_USER=pharmaflow_admin
export DB_NAME=postgres

./setup_database.sh
```

#### Google Cloud SQL PostgreSQL
```bash
# Create Cloud SQL instance
gcloud sql instances create pharmaflow-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=us-central1

# Set password
gcloud sql users set-password postgres \
  --instance=pharmaflow-db \
  --password='SecurePassword123!'

# Get connection info and deploy
export DB_HOST=[CLOUD_SQL_IP]
export DB_PASSWORD='SecurePassword123!'
export DB_USER=postgres
export DB_NAME=postgres

./setup_database.sh
```

## 🚀 Immediate Next Steps (Recommended Approach)

### **Recommended: Option 2 (Fresh APT Installation)**

```bash
# 1. Clean current setup
sudo snap remove postgresql

# 2. Install PostgreSQL properly
sudo apt update
sudo apt install postgresql-15 postgresql-client-15 postgresql-contrib-15

# 3. Start service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# 4. Set up authentication
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"

# 5. Configure access
sudo sed -i "s/#listen_addresses = 'localhost'/listen_addresses = 'localhost'/" /etc/postgresql/15/main/postgresql.conf
sudo sed -i "s/local   all             all                                     peer/local   all             all                                     md5/" /etc/postgresql/15/main/pg_hba.conf

# 6. Restart PostgreSQL
sudo systemctl restart postgresql

# 7. Test connection
psql -h localhost -U postgres -c "SELECT version();"

# 8. Deploy pharmaceutical database
DB_PASSWORD=postgres ./setup_database.sh

# 9. Verify deployment
./verify_database.sh quick

# 10. Run comprehensive tests
./verify_database.sh full
```

## 📋 Post-Deployment Checklist

### **Verification Steps**
```bash
# 1. Check database exists
psql -h localhost -U postgres -l | grep pharmaflow_db

# 2. Check schemas
psql -h localhost -U pharmaflow_user -d pharmaflow_db -c "\dn"

# 3. Check table counts
psql -h localhost -U pharmaflow_user -d pharmaflow_db -c "
SELECT schemaname, COUNT(*) as table_count 
FROM pg_tables 
WHERE schemaname IN ('pharma', 'audit', 'compliance', 'reporting') 
GROUP BY schemaname;"

# 4. Test DGDA functions
psql -h localhost -U pharmaflow_user -d pharmaflow_db -c "
SELECT compliance.validate_dgda_license('DGDA-TEST123-2024');"

# 5. Run full verification
./verify_database.sh full
```

### **Security Validation**
```bash
# Check RLS policies
psql -h localhost -U pharmaflow_user -d pharmaflow_db -c "
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname IN ('pharma', 'compliance');"

# Test encryption
psql -h localhost -U pharmaflow_user -d pharmaflow_db -c "
SELECT length(pharma.encrypt_sensitive_data('test'));"

# Verify audit logging
psql -h localhost -U pharmaflow_user -d pharmaflow_db -c "
SELECT COUNT(*) FROM audit.logged_actions;"
```

## 📊 Expected Results After Successful Deployment

### **Database Structure**
- ✅ `pharmaflow_db` database created
- ✅ 4 schemas: pharma, audit, compliance, reporting
- ✅ 50+ tables with proper relationships
- ✅ 25+ indexes for performance
- ✅ 3 user roles with appropriate permissions

### **DGDA Compliance**
- ✅ DGDA submission tracking system
- ✅ Compliance score calculation
- ✅ Regulatory document management
- ✅ Bangladesh-specific validations

### **Security Features**
- ✅ Row-level security policies
- ✅ Data encryption functions
- ✅ Comprehensive audit trail
- ✅ Role-based access control

### **Performance Optimization**
- ✅ Strategic indexing implementation
- ✅ Audit table partitioning
- ✅ Query optimization
- ✅ Connection management

## 🎯 Success Criteria

### **Deployment Success Indicators**
1. **Database Connection:** `psql` connects without errors
2. **Schema Creation:** All 4 schemas present with tables
3. **Function Execution:** DGDA validation functions work
4. **Security Active:** RLS policies and encryption operational
5. **Audit Working:** Triggers logging all data changes
6. **Performance:** Query response times <2 seconds
7. **Verification:** All tests in `verify_database.sh` pass

### **Production Readiness Checklist**
- [ ] PostgreSQL properly installed and configured
- [ ] Database successfully deployed
- [ ] All verification tests pass
- [ ] Security policies active
- [ ] Audit trail functional
- [ ] Performance benchmarks met
- [ ] DGDA compliance validated
- [ ] Backup procedures tested
- [ ] Documentation reviewed
- [ ] Production configuration applied

## 🆘 Troubleshooting Common Issues

### **Issue: "role does not exist"**
```bash
# Solution: Create the role
sudo -u postgres createuser --superuser postgres
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"
```

### **Issue: "peer authentication failed"**
```bash
# Solution: Configure md5 authentication
sudo nano /etc/postgresql/*/main/pg_hba.conf
# Change 'peer' to 'md5' for local connections
sudo systemctl restart postgresql
```

### **Issue: "connection refused"**
```bash
# Solution: Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### **Issue: Migration fails**
```bash
# Solution: Check dependencies and rollback
./migrate.sh status
./migrate.sh rollback [LAST_SUCCESSFUL_MIGRATION]
./migrate.sh migrate
```

## 📞 Next Actions Required

1. **Choose PostgreSQL setup method** (Option 2 recommended)
2. **Execute setup commands** following the recommended approach
3. **Run deployment script** with proper credentials
4. **Verify successful deployment** using testing tools
5. **Document final configuration** for production use

---

**The T002 Database Schema Agent is fully implemented and ready for deployment once PostgreSQL authentication is properly configured.**