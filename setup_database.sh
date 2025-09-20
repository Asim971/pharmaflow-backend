#!/bin/bash
# T002 Database Schema Agent - Setup Script
# This script sets up PostgreSQL for the pharmaceutical CRM database

set -e

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DB_NAME="pharmaflow_db"
DB_USER="pharmaflow_user"
DB_APP_USER="pharmaflow_app"
DB_READONLY_USER="pharmaflow_readonly"
MIGRATION_DIR="./database/migrations"

echo -e "${BLUE}================================================${NC}"
echo -e "${BLUE}T002 Database Schema Agent - Setup Script${NC}"
echo -e "${BLUE}Pharmaceutical CRM Database Setup${NC}"
echo -e "${BLUE}================================================${NC}"

# Function to check if PostgreSQL is running
check_postgresql() {
    echo -e "${YELLOW}Checking PostgreSQL status...${NC}"
    
    if command -v psql >/dev/null 2>&1; then
        echo -e "${GREEN}✓ PostgreSQL client found${NC}"
    else
        echo -e "${RED}✗ PostgreSQL client not found${NC}"
        echo "Please install PostgreSQL client: sudo apt install postgresql-client"
        exit 1
    fi
    
    # Check if PostgreSQL server is accessible
    if pg_isready -h localhost -p 5432 >/dev/null 2>&1; then
        echo -e "${GREEN}✓ PostgreSQL server is running${NC}"
    else
        echo -e "${RED}✗ PostgreSQL server not accessible${NC}"
        echo "Please ensure PostgreSQL is running and accessible"
        exit 1
    fi
}

# Function to create database and users
setup_database() {
    echo -e "${YELLOW}Setting up database and users...${NC}"
    
    # Check if database exists
    if psql -h localhost -U postgres -lqt | cut -d \| -f 1 | grep -qw $DB_NAME; then
        echo -e "${YELLOW}Database $DB_NAME already exists${NC}"
        read -p "Do you want to recreate it? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            echo -e "${YELLOW}Dropping existing database...${NC}"
            psql -h localhost -U postgres -c "DROP DATABASE IF EXISTS $DB_NAME;"
        else
            echo -e "${GREEN}Using existing database${NC}"
            return 0
        fi
    fi
    
    # Create database and users
    echo -e "${YELLOW}Creating database and users...${NC}"
    psql -h localhost -U postgres -f "$MIGRATION_DIR/001_initial_database_setup.sql"
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Database and users created successfully${NC}"
    else
        echo -e "${RED}✗ Failed to create database and users${NC}"
        exit 1
    fi
}

# Function to run migrations
run_migrations() {
    echo -e "${YELLOW}Running database migrations...${NC}"
    
    # Array of migration files in order
    migrations=(
        "002_schema_organization.sql"
        "003_pharmaceutical_companies.sql"
        "004_user_management.sql"
        "005_customer_hierarchy.sql"
        "006_dgda_submissions.sql"
        "007_audit_infrastructure.sql"
        "008_audit_trigger.sql"
        "009_advanced_indexing.sql"
        "010_data_encryption.sql"
        "011_business_functions.sql"
        "012_automated_triggers.sql"
        "013_validation_tests.sql"
        "014_deployment_migration.sql"
        "015_final_setup.sql"
    )
    
    for migration in "${migrations[@]}"; do
        migration_file="$MIGRATION_DIR/$migration"
        if [ -f "$migration_file" ]; then
            echo -e "${YELLOW}Running migration: $migration${NC}"
            PGPASSWORD='secure_password_change_me' psql -h localhost -U $DB_USER -d $DB_NAME -f "$migration_file"
            
            if [ $? -eq 0 ]; then
                echo -e "${GREEN}✓ Migration $migration completed${NC}"
            else
                echo -e "${RED}✗ Migration $migration failed${NC}"
                exit 1
            fi
        else
            echo -e "${RED}✗ Migration file not found: $migration_file${NC}"
            exit 1
        fi
    done
}

# Function to verify installation
verify_installation() {
    echo -e "${YELLOW}Verifying installation...${NC}"
    
    # Check if key tables exist
    tables=("pharma.pharmaceutical_companies" "pharma.pharma_users" "pharma.customer_hierarchy" "compliance.dgda_submissions" "audit.logged_actions")
    
    for table in "${tables[@]}"; do
        if PGPASSWORD='secure_password_change_me' psql -h localhost -U $DB_USER -d $DB_NAME -c "\d $table" >/dev/null 2>&1; then
            echo -e "${GREEN}✓ Table $table exists${NC}"
        else
            echo -e "${RED}✗ Table $table not found${NC}"
            exit 1
        fi
    done
    
    # Run validation tests
    echo -e "${YELLOW}Running validation tests...${NC}"
    PGPASSWORD='secure_password_change_me' psql -h localhost -U $DB_USER -d $DB_NAME -c "SELECT * FROM test.run_all_tests();"
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Validation tests completed${NC}"
    else
        echo -e "${RED}✗ Validation tests failed${NC}"
        exit 1
    fi
}

# Function to display connection information
display_connection_info() {
    echo -e "${BLUE}================================================${NC}"
    echo -e "${GREEN}T002 Database Schema Setup Complete!${NC}"
    echo -e "${BLUE}================================================${NC}"
    echo -e "${GREEN}Database:${NC} $DB_NAME"
    echo -e "${GREEN}Host:${NC} localhost"
    echo -e "${GREEN}Port:${NC} 5432"
    echo -e "${GREEN}Main User:${NC} $DB_USER"
    echo -e "${GREEN}App User:${NC} $DB_APP_USER"
    echo -e "${GREEN}Readonly User:${NC} $DB_READONLY_USER"
    echo ""
    echo -e "${YELLOW}Connection Examples:${NC}"
    echo "psql -h localhost -U $DB_USER -d $DB_NAME"
    echo "psql -h localhost -U $DB_APP_USER -d $DB_NAME"
    echo ""
    echo -e "${YELLOW}To run tests:${NC}"
    echo "psql -h localhost -U $DB_USER -d $DB_NAME -c \"SELECT * FROM test.run_all_tests();\""
    echo ""
    echo -e "${YELLOW}To check system health:${NC}"
    echo "psql -h localhost -U $DB_USER -d $DB_NAME -c \"SELECT check_system_health();\""
    echo -e "${BLUE}================================================${NC}"
}

# Main execution
main() {
    echo -e "${BLUE}Starting T002 Database Schema Agent setup...${NC}"
    
    # Check if migration directory exists
    if [ ! -d "$MIGRATION_DIR" ]; then
        echo -e "${RED}✗ Migration directory not found: $MIGRATION_DIR${NC}"
        echo "Please ensure you're running this script from the correct directory"
        exit 1
    fi
    
    # Run setup steps
    check_postgresql
    setup_database
    run_migrations
    verify_installation
    display_connection_info
    
    echo -e "${GREEN}T002 Database Schema Agent setup completed successfully!${NC}"
}

# Handle script arguments
case "${1:-}" in
    "check")
        check_postgresql
        ;;
    "setup")
        setup_database
        ;;
    "migrate")
        run_migrations
        ;;
    "verify")
        verify_installation
        ;;
    "help"|"-h"|"--help")
        echo "T002 Database Schema Agent Setup Script"
        echo ""
        echo "Usage: $0 [command]"
        echo ""
        echo "Commands:"
        echo "  check    - Check PostgreSQL connectivity"
        echo "  setup    - Setup database and users only"
        echo "  migrate  - Run migrations only"
        echo "  verify   - Verify installation only"
        echo "  help     - Show this help message"
        echo ""
        echo "Without arguments, runs complete setup process"
        ;;
    *)
        main
        ;;
esac