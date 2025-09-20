# PharmaFlow CRM - Production Deployment Guide

## Overview

This comprehensive guide covers the complete production deployment process for the PharmaFlow CRM system, including infrastructure setup, security configuration, monitoring, and operational procedures.

## Prerequisites

### System Requirements
- **Operating System**: Ubuntu 22.04 LTS or later
- **CPU**: Minimum 4 cores (8 cores recommended)
- **Memory**: Minimum 8GB RAM (16GB recommended)
- **Storage**: Minimum 100GB SSD (500GB recommended)
- **Network**: Static IP address with proper DNS configuration

### Required Software
- Docker 24.0+ and Docker Compose v2
- Node.js 20.x LTS
- PostgreSQL 15+
- Redis 7+
- Nginx (reverse proxy)
- SSL certificates (Let's Encrypt or commercial)

### External Services
- SMTP server for email notifications
- SMS gateway credentials (for Bangladesh SMS service)
- Domain name with DNS access
- Backup storage (AWS S3, Google Cloud Storage, or similar)

## Infrastructure Setup

### 1. Server Provisioning

#### AWS EC2 Instance
```bash
# Recommended instance type: t3.xlarge or larger
# Security groups should allow:
# - HTTP (80) from anywhere
# - HTTPS (443) from anywhere
# - SSH (22) from your IP only
# - PostgreSQL (5432) from application servers only
# - Redis (6379) from application servers only
```

#### DigitalOcean Droplet
```bash
# Create droplet with Ubuntu 22.04
# Minimum: 4GB RAM, 2 vCPUs, 80GB SSD
# Recommended: 8GB RAM, 4 vCPUs, 160GB SSD
```

#### On-Premises Server
```bash
# Ensure proper network configuration
# Configure firewall rules
# Set up monitoring and backup systems
```

### 2. Initial Server Configuration

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install essential packages
sudo apt install -y curl wget git unzip software-properties-common

# Create application user
sudo useradd -m -s /bin/bash pharmaflow
sudo usermod -aG sudo pharmaflow
sudo usermod -aG docker pharmaflow

# Configure SSH key authentication
sudo mkdir -p /home/pharmaflow/.ssh
sudo chown pharmaflow:pharmaflow /home/pharmaflow/.ssh
sudo chmod 700 /home/pharmaflow/.ssh

# Copy your public key to /home/pharmaflow/.ssh/authorized_keys
# Set proper permissions
sudo chmod 600 /home/pharmaflow/.ssh/authorized_keys
sudo chown pharmaflow:pharmaflow /home/pharmaflow/.ssh/authorized_keys
```

### 3. Install Docker and Docker Compose

```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Add user to docker group
sudo usermod -aG docker pharmaflow

# Start and enable Docker
sudo systemctl start docker
sudo systemctl enable docker
```

### 4. Install Node.js

```bash
# Install Node.js 20.x LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

## Application Deployment

### 1. Clone Repository

```bash
# Switch to pharmaflow user
sudo su - pharmaflow

# Create application directory
mkdir -p /home/pharmaflow/apps
cd /home/pharmaflow/apps

# Clone the repository
git clone https://github.com/your-organization/pharmaflow-crm.git
cd pharmaflow-crm

# Install dependencies
npm ci --production
```

### 2. Environment Configuration

```bash
# Create production environment file
cp .env.example .env.production

# Edit environment variables
nano .env.production
```

#### Required Environment Variables

```env
# Application Configuration
NODE_ENV=production
PORT=3000
APP_NAME=PharmaFlow CRM
APP_VERSION=1.0.0

# Database Configuration
DATABASE_URL=postgresql://pharmaflow_user:secure_password@localhost:5432/pharmaflow_prod
DATABASE_SSL=true
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=20

# Redis Configuration
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=secure_redis_password

# Security Configuration
ENCRYPTION_KEY=your-32-character-encryption-key
JWT_SECRET=your-jwt-secret-key
SESSION_SECRET=your-session-secret

# DGDA API Configuration
DGDA_API_URL=https://api.dgda.gov.bd
DGDA_API_KEY=your-dgda-api-key
DGDA_API_SECRET=your-dgda-api-secret

# SMS Configuration (Bangladesh)
SMS_API_URL=https://sms.provider.com/api
SMS_API_KEY=your-sms-api-key
SMS_SENDER_ID=PharmaFlow

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@company.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@pharmaflow.com

# File Upload Configuration
UPLOAD_PATH=/home/pharmaflow/uploads
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=pdf,jpg,jpeg,png

# Monitoring Configuration
HEALTH_CHECK_ENDPOINT=/health
METRICS_ENDPOINT=/metrics
LOG_LEVEL=info

# Security Headers
CORS_ORIGIN=https://yourdomain.com
CSP_POLICY=default-src 'self'
```

### 3. Build Application

```bash
# Build TypeScript application
npm run build

# Verify build
ls -la dist/
```

### 4. Database Setup

#### Install PostgreSQL

```bash
# Install PostgreSQL 15
sudo apt install postgresql-15 postgresql-contrib

# Start and enable PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres createuser --pwprompt pharmaflow_user
sudo -u postgres createdb -O pharmaflow_user pharmaflow_prod

# Configure PostgreSQL
sudo nano /etc/postgresql/15/main/postgresql.conf
```

#### PostgreSQL Configuration

```conf
# /etc/postgresql/15/main/postgresql.conf
listen_addresses = 'localhost'
port = 5432
max_connections = 100
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
```

```conf
# /etc/postgresql/15/main/pg_hba.conf
local   all             pharmaflow_user                         md5
host    all             pharmaflow_user    127.0.0.1/32         md5
```

#### Run Database Migrations

```bash
# Run database migrations
npm run migrate:prod

# Verify database setup
npm run db:verify
```

### 5. Redis Setup

```bash
# Install Redis
sudo apt install redis-server

# Configure Redis
sudo nano /etc/redis/redis.conf
```

#### Redis Configuration

```conf
# /etc/redis/redis.conf
bind 127.0.0.1
port 6379
requirepass secure_redis_password
maxmemory 256mb
maxmemory-policy allkeys-lru
save 900 1
save 300 10
save 60 10000
```

```bash
# Restart Redis
sudo systemctl restart redis
sudo systemctl enable redis

# Test Redis connection
redis-cli -a secure_redis_password ping
```

### 6. Application Process Management

#### Install PM2

```bash
# Install PM2 globally
sudo npm install -g pm2

# Create PM2 ecosystem file
nano ecosystem.config.js
```

#### PM2 Configuration

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'pharmaflow-crm',
    script: './dist/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    env_file: '.env.production',
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '500M',
    node_args: '--max_old_space_size=512',
    restart_delay: 4000,
    max_restarts: 10,
    min_uptime: '10s'
  }]
};
```

#### Start Application

```bash
# Create logs directory
mkdir -p logs

# Start application with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u pharmaflow --hp /home/pharmaflow

# Verify application is running
pm2 status
pm2 logs pharmaflow-crm
```

## Reverse Proxy and SSL

### 1. Install and Configure Nginx

```bash
# Install Nginx
sudo apt install nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/pharmaflow
```

#### Nginx Configuration

```nginx
# /etc/nginx/sites-available/pharmaflow
upstream pharmaflow_backend {
    server 127.0.0.1:3000;
    keepalive 32;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private auth;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Client Upload Limits
    client_max_body_size 20M;
    client_body_timeout 12;
    client_header_timeout 12;
    keepalive_timeout 15;
    send_timeout 10;

    # Proxy Configuration
    location / {
        proxy_pass http://pharmaflow_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }

    # Health Check Endpoint
    location /health {
        proxy_pass http://pharmaflow_backend;
        access_log off;
    }

    # Static Files
    location /uploads {
        alias /home/pharmaflow/uploads;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Deny access to sensitive files
    location ~ /\. {
        deny all;
    }

    location ~ \.(env|log|conf)$ {
        deny all;
    }
}
```

#### Enable Nginx Site

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/pharmaflow /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### 2. SSL Certificate Setup

```bash
# Install Certbot
sudo apt install snapd
sudo snap install core; sudo snap refresh core
sudo snap install --classic certbot

# Create symlink
sudo ln -s /snap/bin/certbot /usr/bin/certbot

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Test automatic renewal
sudo certbot renew --dry-run

# Set up automatic renewal
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

## Security Configuration

### 1. Firewall Setup

```bash
# Install and configure UFW
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# Verify firewall status
sudo ufw status verbose
```

### 2. Fail2Ban Configuration

```bash
# Install Fail2Ban
sudo apt install fail2ban

# Create custom configuration
sudo nano /etc/fail2ban/jail.local
```

```ini
# /etc/fail2ban/jail.local
[DEFAULT]
bantime = 10m
findtime = 10m
maxretry = 5
backend = systemd

[sshd]
enabled = true
port = ssh
logpath = %(sshd_log)s
backend = %(sshd_backend)s

[nginx-http-auth]
enabled = true

[nginx-noscript]
enabled = true

[nginx-badbots]
enabled = true

[nginx-noproxy]
enabled = true
```

```bash
# Start and enable Fail2Ban
sudo systemctl start fail2ban
sudo systemctl enable fail2ban

# Check status
sudo fail2ban-client status
```

### 3. System Hardening

```bash
# Update system automatically
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades

# Configure automatic security updates
echo 'Unattended-Upgrade::Automatic-Reboot "false";' | sudo tee -a /etc/apt/apt.conf.d/50unattended-upgrades

# Disable root login
sudo passwd -l root

# Configure SSH security
sudo nano /etc/ssh/sshd_config
```

```conf
# /etc/ssh/sshd_config security settings
Protocol 2
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
X11Forwarding no
MaxAuthTries 3
ClientAliveInterval 300
ClientAliveCountMax 2
```

### 4. Application Security

```bash
# Set proper file permissions
sudo chown -R pharmaflow:pharmaflow /home/pharmaflow/apps/pharmaflow-crm
chmod 755 /home/pharmaflow/apps/pharmaflow-crm
chmod 600 /home/pharmaflow/apps/pharmaflow-crm/.env.production

# Create uploads directory with proper permissions
mkdir -p /home/pharmaflow/uploads
chmod 755 /home/pharmaflow/uploads
```

## Monitoring and Logging

### 1. Application Monitoring

```bash
# Install and configure monitoring tools
npm install -g @pm2/pm2-server-monit

# Connect to PM2 monitoring
pm2 link your-secret-key your-public-key
```

### 2. System Monitoring

```bash
# Install system monitoring tools
sudo apt install htop iotop nethogs

# Install and configure Prometheus Node Exporter
wget https://github.com/prometheus/node_exporter/releases/latest/download/node_exporter-*.linux-amd64.tar.gz
tar xvfz node_exporter-*.linux-amd64.tar.gz
sudo mv node_exporter-*/node_exporter /usr/local/bin/
sudo useradd -rs /bin/false node_exporter

# Create systemd service
sudo nano /etc/systemd/system/node_exporter.service
```

```ini
# /etc/systemd/system/node_exporter.service
[Unit]
Description=Node Exporter
After=network.target

[Service]
User=node_exporter
Group=node_exporter
Type=simple
ExecStart=/usr/local/bin/node_exporter

[Install]
WantedBy=multi-user.target
```

```bash
# Start Node Exporter
sudo systemctl daemon-reload
sudo systemctl start node_exporter
sudo systemctl enable node_exporter
```

### 3. Log Management

```bash
# Configure log rotation
sudo nano /etc/logrotate.d/pharmaflow
```

```conf
# /etc/logrotate.d/pharmaflow
/home/pharmaflow/apps/pharmaflow-crm/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 pharmaflow pharmaflow
    postrotate
        /usr/bin/pm2 reloadLogs
    endscript
}
```

### 4. Health Checks

```bash
# Create health check script
nano /home/pharmaflow/scripts/health-check.sh
```

```bash
#!/bin/bash
# /home/pharmaflow/scripts/health-check.sh

HEALTH_URL="https://yourdomain.com/health"
LOG_FILE="/home/pharmaflow/logs/health-check.log"

# Check application health
response=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_URL)

if [ $response -eq 200 ]; then
    echo "$(date): Health check PASSED" >> $LOG_FILE
    exit 0
else
    echo "$(date): Health check FAILED - HTTP $response" >> $LOG_FILE
    # Send alert notification
    # Restart application if needed
    exit 1
fi
```

```bash
# Make script executable
chmod +x /home/pharmaflow/scripts/health-check.sh

# Add to crontab
crontab -e
# Add: */5 * * * * /home/pharmaflow/scripts/health-check.sh
```

## Backup and Recovery

### 1. Database Backup

```bash
# Create backup script
nano /home/pharmaflow/scripts/backup-database.sh
```

```bash
#!/bin/bash
# /home/pharmaflow/scripts/backup-database.sh

BACKUP_DIR="/home/pharmaflow/backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="pharmaflow_prod"
DB_USER="pharmaflow_user"

# Create backup directory
mkdir -p $BACKUP_DIR

# Create database backup
pg_dump -h localhost -U $DB_USER -d $DB_NAME | gzip > $BACKUP_DIR/pharmaflow_db_$DATE.sql.gz

# Upload to S3 (optional)
# aws s3 cp $BACKUP_DIR/pharmaflow_db_$DATE.sql.gz s3://your-backup-bucket/database/

# Keep only last 30 days of backups
find $BACKUP_DIR -name "pharmaflow_db_*.sql.gz" -mtime +30 -delete

echo "Database backup completed: pharmaflow_db_$DATE.sql.gz"
```

### 2. Application Backup

```bash
# Create application backup script
nano /home/pharmaflow/scripts/backup-application.sh
```

```bash
#!/bin/bash
# /home/pharmaflow/scripts/backup-application.sh

BACKUP_DIR="/home/pharmaflow/backups"
APP_DIR="/home/pharmaflow/apps/pharmaflow-crm"
UPLOAD_DIR="/home/pharmaflow/uploads"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup application files
tar -czf $BACKUP_DIR/pharmaflow_app_$DATE.tar.gz -C $APP_DIR .

# Backup uploads
tar -czf $BACKUP_DIR/pharmaflow_uploads_$DATE.tar.gz -C $UPLOAD_DIR .

# Upload to S3 (optional)
# aws s3 cp $BACKUP_DIR/pharmaflow_app_$DATE.tar.gz s3://your-backup-bucket/application/
# aws s3 cp $BACKUP_DIR/pharmaflow_uploads_$DATE.tar.gz s3://your-backup-bucket/uploads/

# Keep only last 7 days of application backups
find $BACKUP_DIR -name "pharmaflow_app_*.tar.gz" -mtime +7 -delete
find $BACKUP_DIR -name "pharmaflow_uploads_*.tar.gz" -mtime +7 -delete

echo "Application backup completed: pharmaflow_app_$DATE.tar.gz"
```

### 3. Automated Backup Schedule

```bash
# Make scripts executable
chmod +x /home/pharmaflow/scripts/backup-*.sh

# Add to crontab
crontab -e
```

```cron
# Daily database backup at 2 AM
0 2 * * * /home/pharmaflow/scripts/backup-database.sh

# Weekly application backup on Sunday at 3 AM
0 3 * * 0 /home/pharmaflow/scripts/backup-application.sh
```

## Deployment Automation

### 1. Deployment Script

```bash
# Create deployment script
nano /home/pharmaflow/scripts/deploy.sh
```

```bash
#!/bin/bash
# /home/pharmaflow/scripts/deploy.sh

set -e

APP_DIR="/home/pharmaflow/apps/pharmaflow-crm"
BACKUP_DIR="/home/pharmaflow/backups"
DATE=$(date +%Y%m%d_%H%M%S)

echo "Starting deployment at $(date)"

# Create pre-deployment backup
echo "Creating pre-deployment backup..."
$HOME/scripts/backup-application.sh

# Navigate to application directory
cd $APP_DIR

# Pull latest changes
echo "Pulling latest changes from Git..."
git fetch origin
git reset --hard origin/main

# Install dependencies
echo "Installing dependencies..."
npm ci --production

# Build application
echo "Building application..."
npm run build

# Run database migrations
echo "Running database migrations..."
npm run migrate:prod

# Restart application
echo "Restarting application..."
pm2 restart pharmaflow-crm

# Wait for application to start
sleep 10

# Health check
echo "Performing health check..."
if /home/pharmaflow/scripts/health-check.sh; then
    echo "Deployment successful! Application is healthy."
else
    echo "Deployment failed! Health check failed."
    echo "Rolling back..."
    # Implement rollback logic here
    exit 1
fi

echo "Deployment completed at $(date)"
```

### 2. Zero-Downtime Deployment

```bash
# Create zero-downtime deployment script
nano /home/pharmaflow/scripts/deploy-zero-downtime.sh
```

```bash
#!/bin/bash
# /home/pharmaflow/scripts/deploy-zero-downtime.sh

set -e

APP_DIR="/home/pharmaflow/apps/pharmaflow-crm"
STAGING_DIR="/home/pharmaflow/staging/pharmaflow-crm"
BACKUP_DIR="/home/pharmaflow/backups"
DATE=$(date +%Y%m%d_%H%M%S)

echo "Starting zero-downtime deployment at $(date)"

# Create staging directory
mkdir -p $STAGING_DIR

# Clone application to staging
echo "Preparing staging environment..."
rsync -av --exclude=node_modules --exclude=.git $APP_DIR/ $STAGING_DIR/

cd $STAGING_DIR

# Pull latest changes
git fetch origin
git reset --hard origin/main

# Install dependencies and build
npm ci --production
npm run build

# Run database migrations (if any)
npm run migrate:prod

# Start new instance on different port
echo "Starting new instance..."
PORT=3001 pm2 start ecosystem.config.js --name pharmaflow-crm-new

# Wait for new instance to be ready
sleep 15

# Health check new instance
if curl -f http://localhost:3001/health; then
    echo "New instance is healthy. Switching traffic..."
    
    # Update Nginx to point to new instance
    sudo sed -i 's/server 127.0.0.1:3000;/server 127.0.0.1:3001;/' /etc/nginx/sites-available/pharmaflow
    sudo nginx -t && sudo systemctl reload nginx
    
    # Stop old instance
    pm2 delete pharmaflow-crm
    
    # Rename new instance
    pm2 delete pharmaflow-crm-new
    cd $APP_DIR && pm2 start ecosystem.config.js
    
    # Update Nginx back to port 3000
    sudo sed -i 's/server 127.0.0.1:3001;/server 127.0.0.1:3000;/' /etc/nginx/sites-available/pharmaflow
    sudo nginx -t && sudo systemctl reload nginx
    
    echo "Zero-downtime deployment completed successfully!"
else
    echo "New instance health check failed. Rolling back..."
    pm2 delete pharmaflow-crm-new
    exit 1
fi
```

## Operational Procedures

### 1. Application Management

```bash
# Start application
pm2 start pharmaflow-crm

# Stop application
pm2 stop pharmaflow-crm

# Restart application
pm2 restart pharmaflow-crm

# Reload application (zero-downtime)
pm2 reload pharmaflow-crm

# View logs
pm2 logs pharmaflow-crm

# Monitor application
pm2 monit

# View application status
pm2 status
```

### 2. Database Management

```bash
# Connect to database
psql -h localhost -U pharmaflow_user -d pharmaflow_prod

# Create database backup
pg_dump -h localhost -U pharmaflow_user -d pharmaflow_prod > backup.sql

# Restore database backup
psql -h localhost -U pharmaflow_user -d pharmaflow_prod < backup.sql

# Check database connections
sudo -u postgres psql -c "SELECT * FROM pg_stat_activity WHERE datname='pharmaflow_prod';"
```

### 3. Log Analysis

```bash
# View application logs
tail -f /home/pharmaflow/apps/pharmaflow-crm/logs/combined.log

# Search for errors
grep -i error /home/pharmaflow/apps/pharmaflow-crm/logs/combined.log

# View Nginx access logs
sudo tail -f /var/log/nginx/access.log

# View Nginx error logs
sudo tail -f /var/log/nginx/error.log

# Check system logs
sudo journalctl -f -u pharmaflow-crm
```

### 4. Performance Monitoring

```bash
# Check system resources
htop

# Monitor disk usage
df -h

# Monitor network usage
nethogs

# Check database performance
sudo -u postgres psql -d pharmaflow_prod -c "SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;"

# Monitor Redis
redis-cli -a secure_redis_password info
```

## Troubleshooting Guide

### Common Issues

#### 1. Application Won't Start
```bash
# Check PM2 logs
pm2 logs pharmaflow-crm

# Check environment variables
cat .env.production

# Check port availability
sudo netstat -tlnp | grep :3000

# Check database connection
npm run db:test
```

#### 2. Database Connection Issues
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check database user permissions
sudo -u postgres psql -c "\du pharmaflow_user"

# Test database connection
psql -h localhost -U pharmaflow_user -d pharmaflow_prod -c "SELECT 1;"
```

#### 3. High Memory Usage
```bash
# Check memory usage
free -h

# Check application memory
pm2 show pharmaflow-crm

# Restart application with memory limit
pm2 restart pharmaflow-crm --max-memory-restart 500M
```

#### 4. SSL Certificate Issues
```bash
# Check certificate status
sudo certbot certificates

# Renew certificate manually
sudo certbot renew

# Test SSL configuration
openssl s_client -connect yourdomain.com:443
```

### Emergency Procedures

#### 1. Complete System Recovery
```bash
# Stop all services
pm2 stop all
sudo systemctl stop nginx
sudo systemctl stop postgresql
sudo systemctl stop redis

# Start services in order
sudo systemctl start postgresql
sudo systemctl start redis
pm2 start pharmaflow-crm
sudo systemctl start nginx

# Verify all services
sudo systemctl status postgresql redis nginx
pm2 status
```

#### 2. Database Recovery
```bash
# Restore from latest backup
sudo -u postgres psql -c "DROP DATABASE IF EXISTS pharmaflow_prod;"
sudo -u postgres psql -c "CREATE DATABASE pharmaflow_prod OWNER pharmaflow_user;"
gunzip -c /home/pharmaflow/backups/pharmaflow_db_latest.sql.gz | psql -h localhost -U pharmaflow_user -d pharmaflow_prod
```

#### 3. Application Rollback
```bash
# Rollback to previous version
cd /home/pharmaflow/apps/pharmaflow-crm
git log --oneline -10
git reset --hard PREVIOUS_COMMIT_HASH
npm ci --production
npm run build
pm2 restart pharmaflow-crm
```

## Maintenance Schedule

### Daily Tasks
- [ ] Check application health status
- [ ] Review application logs for errors
- [ ] Monitor system resources
- [ ] Verify backup completion

### Weekly Tasks
- [ ] Review security logs
- [ ] Check SSL certificate expiration
- [ ] Update system packages
- [ ] Review database performance
- [ ] Test backup restoration

### Monthly Tasks
- [ ] Security audit and vulnerability scan
- [ ] Performance optimization review
- [ ] Capacity planning assessment
- [ ] Update application dependencies
- [ ] Review and rotate logs

### Quarterly Tasks
- [ ] Disaster recovery testing
- [ ] Security penetration testing
- [ ] Full system backup verification
- [ ] Update documentation
- [ ] Review monitoring and alerting rules

## Security Checklist

### Pre-Deployment Security
- [ ] Environment variables secured
- [ ] Database passwords changed from defaults
- [ ] SSL certificates installed and configured
- [ ] Firewall rules configured
- [ ] Fail2Ban configured and running
- [ ] SSH key-based authentication only
- [ ] Root login disabled
- [ ] Application user with limited privileges

### Post-Deployment Security
- [ ] Security headers configured in Nginx
- [ ] CORS properly configured
- [ ] File upload restrictions in place
- [ ] Database access limited to application
- [ ] Redis password protected
- [ ] Log files secured and rotated
- [ ] Backup files encrypted
- [ ] Monitoring and alerting active

## Performance Optimization

### Database Optimization
```sql
-- Create necessary indexes
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);
CREATE INDEX CONCURRENTLY idx_users_phone ON users(phone_number);
CREATE INDEX CONCURRENTLY idx_audit_timestamp ON audit_trail(timestamp);
CREATE INDEX CONCURRENTLY idx_audit_user_id ON audit_trail(user_id);

-- Update statistics
ANALYZE;

-- Configure connection pooling
-- Set in environment: DATABASE_POOL_MIN=2, DATABASE_POOL_MAX=20
```

### Application Optimization
```bash
# Enable PM2 clustering
pm2 start ecosystem.config.js --instances max

# Configure Node.js memory optimization
pm2 restart pharmaflow-crm --node-args="--max_old_space_size=512"

# Enable compression in Nginx (already configured above)
```

### Monitoring Optimization
```bash
# Set up log aggregation
# Configure application performance monitoring
# Set up alerts for critical metrics
# Monitor database query performance
```

## Conclusion

This production deployment guide provides comprehensive coverage of all aspects needed to successfully deploy and maintain the PharmaFlow CRM system in a production environment. Regular maintenance, monitoring, and security updates are essential for optimal performance and security.

For additional support or questions, refer to the application documentation or contact the development team.

---

**Document Version**: 1.0  
**Last Updated**: $(date +%Y-%m-%d)  
**Maintained By**: PharmaFlow Development Team