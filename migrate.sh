#!/bin/bash

# T002 Database Schema Agent - Advanced Migration Runner
# Pharmaceutical CRM Database Migration Tool with Rollback Support
# Created for Bangladesh Pharmaceutical Industry with DGDA Compliance

set -euo pipefail

# Color definitions for output
readonly RED='\033[0;31m'
readonly GREEN='\033[0;32m'
readonly YELLOW='\033[0;33m'
readonly BLUE='\033[0;34m'
readonly PURPLE='\033[0;35m'
readonly CYAN='\033[0;36m'
readonly WHITE='\033[1;37m'
readonly NC='\033[0m' # No Color

# Configuration
readonly SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly MIGRATIONS_DIR="$SCRIPT_DIR/database/migrations"
readonly BACKUP_DIR="$SCRIPT_DIR/database/backups"
readonly LOGS_DIR="$SCRIPT_DIR/logs"
readonly CONFIG_FILE="$SCRIPT_DIR/.migration_config"

# Default database configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-pharmaflow_db}"
DB_USER="${DB_USER:-pharmaflow_user}"
DB_PASSWORD="${DB_PASSWORD:-}"

# Migration tracking
readonly MIGRATION_TABLE="_migration_history"
readonly LOCK_TABLE="_migration_lock"

# Initialize directories
mkdir -p "$BACKUP_DIR" "$LOGS_DIR"

# Logging function
log() {
    local level="$1"
    shift
    local message="$*"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    case "$level" in
        "INFO")  echo -e "${GREEN}[INFO]${NC} $message" ;;
        "WARN")  echo -e "${YELLOW}[WARN]${NC} $message" ;;
        "ERROR") echo -e "${RED}[ERROR]${NC} $message" ;;
        "DEBUG") echo -e "${BLUE}[DEBUG]${NC} $message" ;;
        "SUCCESS") echo -e "${GREEN}[SUCCESS]${NC} $message" ;;
    esac
    
    echo "[$timestamp] [$level] $message" >> "$LOGS_DIR/migration.log"
}

# Database connection test
test_db_connection() {
    log "INFO" "Testing database connection..."
    
    if PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT 1;" &>/dev/null; then
        log "SUCCESS" "Database connection successful"
        return 0
    else
        log "ERROR" "Database connection failed"
        return 1
    fi
}

# Create migration tracking infrastructure
setup_migration_tracking() {
    log "INFO" "Setting up migration tracking infrastructure..."
    
    local setup_sql="
    -- Create migration history table if not exists
    CREATE TABLE IF NOT EXISTS $MIGRATION_TABLE (
        id SERIAL PRIMARY KEY,
        migration_name VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        applied_by VARCHAR(100) DEFAULT CURRENT_USER,
        execution_time_ms INTEGER,
        checksum VARCHAR(64),
        rollback_sql TEXT,
        status VARCHAR(20) DEFAULT 'applied' CHECK (status IN ('applied', 'rolled_back', 'failed')),
        error_message TEXT,
        migration_batch INTEGER DEFAULT 1
    );

    -- Create migration lock table
    CREATE TABLE IF NOT EXISTS $LOCK_TABLE (
        id INTEGER PRIMARY KEY DEFAULT 1,
        locked_at TIMESTAMP WITH TIME ZONE,
        locked_by VARCHAR(100),
        process_id INTEGER,
        CONSTRAINT single_lock CHECK (id = 1)
    );

    -- Create indexes for performance
    CREATE INDEX IF NOT EXISTS idx_migration_history_name ON $MIGRATION_TABLE (migration_name);
    CREATE INDEX IF NOT EXISTS idx_migration_history_status ON $MIGRATION_TABLE (status);
    CREATE INDEX IF NOT EXISTS idx_migration_history_batch ON $MIGRATION_TABLE (migration_batch);
    
    -- Grant permissions
    GRANT SELECT, INSERT, UPDATE ON $MIGRATION_TABLE TO pharmaflow_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON $LOCK_TABLE TO pharmaflow_app;
    GRANT USAGE ON SEQUENCE ${MIGRATION_TABLE}_id_seq TO pharmaflow_app;
    "
    
    if execute_sql "$setup_sql" "Migration tracking setup"; then
        log "SUCCESS" "Migration tracking infrastructure ready"
    else
        log "ERROR" "Failed to setup migration tracking"
        return 1
    fi
}

# Execute SQL with error handling and timing
execute_sql() {
    local sql="$1"
    local description="${2:-SQL execution}"
    local start_time=$(date +%s%3N)
    
    if PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
        -v ON_ERROR_STOP=1 -c "$sql" &>>"$LOGS_DIR/migration.log"; then
        local end_time=$(date +%s%3N)
        local execution_time=$((end_time - start_time))
        log "SUCCESS" "$description completed in ${execution_time}ms"
        return 0
    else
        log "ERROR" "$description failed"
        return 1
    fi
}

# Calculate file checksum
calculate_checksum() {
    local file="$1"
    if [[ -f "$file" ]]; then
        sha256sum "$file" | cut -d' ' -f1
    else
        echo ""
    fi
}

# Acquire migration lock
acquire_lock() {
    log "INFO" "Acquiring migration lock..."
    
    local lock_sql="
    INSERT INTO $LOCK_TABLE (locked_at, locked_by, process_id)
    VALUES (CURRENT_TIMESTAMP, CURRENT_USER, $$)
    ON CONFLICT (id) DO UPDATE SET
        locked_at = EXCLUDED.locked_at,
        locked_by = EXCLUDED.locked_by,
        process_id = EXCLUDED.process_id
    WHERE $LOCK_TABLE.locked_at < CURRENT_TIMESTAMP - INTERVAL '1 hour';
    "
    
    if execute_sql "$lock_sql" "Lock acquisition"; then
        log "SUCCESS" "Migration lock acquired"
        return 0
    else
        log "ERROR" "Could not acquire migration lock - another migration may be running"
        return 1
    fi
}

# Release migration lock
release_lock() {
    log "INFO" "Releasing migration lock..."
    execute_sql "DELETE FROM $LOCK_TABLE WHERE id = 1;" "Lock release"
}

# Get list of applied migrations
get_applied_migrations() {
    PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
        -t -c "SELECT migration_name FROM $MIGRATION_TABLE WHERE status = 'applied' ORDER BY applied_at;" 2>/dev/null | tr -d ' '
}

# Get next batch number
get_next_batch_number() {
    PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
        -t -c "SELECT COALESCE(MAX(migration_batch), 0) + 1 FROM $MIGRATION_TABLE;" 2>/dev/null | tr -d ' '
}

# Check migration dependencies
check_dependencies() {
    local migration_file="$1"
    local dependencies=$(grep "^-- DEPENDS:" "$migration_file" 2>/dev/null | sed 's/-- DEPENDS: //' || echo "")
    
    if [[ -n "$dependencies" ]]; then
        log "INFO" "Checking dependencies for $(basename "$migration_file"): $dependencies"
        local applied_migrations
        applied_migrations=$(get_applied_migrations)
        
        IFS=',' read -ra DEPS <<< "$dependencies"
        for dep in "${DEPS[@]}"; do
            dep=$(echo "$dep" | xargs) # trim whitespace
            if ! echo "$applied_migrations" | grep -q "^$dep$"; then
                log "ERROR" "Dependency not met: $dep is required for $(basename "$migration_file")"
                return 1
            fi
        done
        log "SUCCESS" "All dependencies satisfied"
    fi
    return 0
}

# Create database backup
create_backup() {
    local backup_name="backup_$(date +%Y%m%d_%H%M%S)"
    local backup_file="$BACKUP_DIR/${backup_name}.sql"
    
    log "INFO" "Creating database backup: $backup_name"
    
    if PGPASSWORD="$DB_PASSWORD" pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" \
        --format=plain --no-owner --no-privileges "$DB_NAME" > "$backup_file" 2>>"$LOGS_DIR/migration.log"; then
        log "SUCCESS" "Backup created: $backup_file"
        echo "$backup_file"
        return 0
    else
        log "ERROR" "Backup creation failed"
        return 1
    fi
}

# Extract rollback SQL from migration file
extract_rollback_sql() {
    local migration_file="$1"
    local rollback_sql=""
    local in_rollback_section=false
    
    while IFS= read -r line; do
        if [[ "$line" =~ ^--[[:space:]]*ROLLBACK[[:space:]]*START ]]; then
            in_rollback_section=true
            continue
        elif [[ "$line" =~ ^--[[:space:]]*ROLLBACK[[:space:]]*END ]]; then
            in_rollback_section=false
            continue
        elif [[ "$in_rollback_section" = true ]]; then
            # Remove leading -- from rollback lines
            rollback_sql+=$(echo "$line" | sed 's/^--[[:space:]]*//')$'\n'
        fi
    done < "$migration_file"
    
    echo "$rollback_sql"
}

# Apply single migration
apply_migration() {
    local migration_file="$1"
    local migration_name=$(basename "$migration_file" .sql)
    local batch_number="$2"
    
    log "INFO" "Applying migration: $migration_name"
    
    # Check dependencies
    if ! check_dependencies "$migration_file"; then
        return 1
    fi
    
    # Calculate checksum
    local checksum=$(calculate_checksum "$migration_file")
    
    # Extract rollback SQL
    local rollback_sql=$(extract_rollback_sql "$migration_file")
    
    # Start timing
    local start_time=$(date +%s%3N)
    
    # Execute migration
    local temp_sql=$(mktemp)
    cat "$migration_file" > "$temp_sql"
    
    if PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
        -v ON_ERROR_STOP=1 -f "$temp_sql" &>>"$LOGS_DIR/migration.log"; then
        
        local end_time=$(date +%s%3N)
        local execution_time=$((end_time - start_time))
        
        # Record successful migration
        local record_sql="
        INSERT INTO $MIGRATION_TABLE (
            migration_name, execution_time_ms, checksum, rollback_sql, migration_batch
        ) VALUES (
            '$migration_name', $execution_time, '$checksum', 
            \$\$$(echo "$rollback_sql" | sed "s/'/''/g")\$\$, $batch_number
        );"
        
        if execute_sql "$record_sql" "Migration record"; then
            log "SUCCESS" "Migration $migration_name applied successfully in ${execution_time}ms"
            rm -f "$temp_sql"
            return 0
        else
            log "ERROR" "Failed to record migration $migration_name"
            rm -f "$temp_sql"
            return 1
        fi
    else
        # Record failed migration
        local error_msg=$(tail -n 10 "$LOGS_DIR/migration.log" | tr '\n' ' ')
        local record_error_sql="
        INSERT INTO $MIGRATION_TABLE (
            migration_name, status, error_message, checksum, migration_batch
        ) VALUES (
            '$migration_name', 'failed', '$error_msg', '$checksum', $batch_number
        );"
        
        execute_sql "$record_error_sql" "Failed migration record" || true
        log "ERROR" "Migration $migration_name failed"
        rm -f "$temp_sql"
        return 1
    fi
}

# Rollback single migration
rollback_migration() {
    local migration_name="$1"
    
    log "INFO" "Rolling back migration: $migration_name"
    
    # Get rollback SQL
    local rollback_sql=$(PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
        -t -c "SELECT rollback_sql FROM $MIGRATION_TABLE WHERE migration_name = '$migration_name' AND status = 'applied';" 2>/dev/null)
    
    if [[ -z "$rollback_sql" || "$rollback_sql" = " " ]]; then
        log "ERROR" "No rollback SQL found for migration: $migration_name"
        return 1
    fi
    
    # Execute rollback
    local temp_sql=$(mktemp)
    echo "$rollback_sql" > "$temp_sql"
    
    if PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
        -v ON_ERROR_STOP=1 -f "$temp_sql" &>>"$LOGS_DIR/migration.log"; then
        
        # Update migration status
        local update_sql="
        UPDATE $MIGRATION_TABLE 
        SET status = 'rolled_back' 
        WHERE migration_name = '$migration_name';"
        
        if execute_sql "$update_sql" "Rollback record"; then
            log "SUCCESS" "Migration $migration_name rolled back successfully"
            rm -f "$temp_sql"
            return 0
        else
            log "ERROR" "Failed to record rollback for $migration_name"
            rm -f "$temp_sql"
            return 1
        fi
    else
        log "ERROR" "Rollback failed for migration: $migration_name"
        rm -f "$temp_sql"
        return 1
    fi
}

# Run migrations
run_migrations() {
    local dry_run="${1:-false}"
    
    if [[ "$dry_run" = "true" ]]; then
        log "INFO" "DRY RUN - No changes will be made"
    fi
    
    # Get list of migration files
    local migration_files=()
    while IFS= read -r -d '' file; do
        migration_files+=("$file")
    done < <(find "$MIGRATIONS_DIR" -name "*.sql" -type f -print0 | sort -z)
    
    if [[ ${#migration_files[@]} -eq 0 ]]; then
        log "WARN" "No migration files found in $MIGRATIONS_DIR"
        return 1
    fi
    
    # Get applied migrations
    local applied_migrations
    applied_migrations=$(get_applied_migrations)
    
    # Get next batch number
    local batch_number
    batch_number=$(get_next_batch_number)
    
    local pending_migrations=()
    local migration_count=0
    
    # Find pending migrations
    for migration_file in "${migration_files[@]}"; do
        local migration_name=$(basename "$migration_file" .sql)
        if ! echo "$applied_migrations" | grep -q "^$migration_name$"; then
            pending_migrations+=("$migration_file")
            ((migration_count++))
        fi
    done
    
    if [[ $migration_count -eq 0 ]]; then
        log "INFO" "No pending migrations found"
        return 0
    fi
    
    log "INFO" "Found $migration_count pending migrations"
    
    # Create backup before applying migrations
    if [[ "$dry_run" = "false" ]]; then
        local backup_file
        if ! backup_file=$(create_backup); then
            log "ERROR" "Backup creation failed - aborting migrations"
            return 1
        fi
        log "INFO" "Backup created: $backup_file"
    fi
    
    # Apply migrations
    local success_count=0
    local failure_count=0
    
    for migration_file in "${pending_migrations[@]}"; do
        local migration_name=$(basename "$migration_file" .sql)
        
        if [[ "$dry_run" = "true" ]]; then
            log "INFO" "Would apply: $migration_name"
            ((success_count++))
        else
            if apply_migration "$migration_file" "$batch_number"; then
                ((success_count++))
            else
                ((failure_count++))
                log "ERROR" "Migration failed: $migration_name"
                break
            fi
        fi
    done
    
    # Summary
    if [[ "$dry_run" = "true" ]]; then
        log "INFO" "DRY RUN COMPLETE: $success_count migrations would be applied"
    else
        log "INFO" "MIGRATION COMPLETE: $success_count applied, $failure_count failed"
        if [[ $failure_count -gt 0 ]]; then
            return 1
        fi
    fi
    
    return 0
}

# Rollback migrations
rollback_migrations() {
    local target_migration="$1"
    local batch_number="$2"
    
    if [[ -n "$target_migration" ]]; then
        log "INFO" "Rolling back to migration: $target_migration"
        
        # Get migrations to rollback (in reverse order)
        local migrations_to_rollback
        migrations_to_rollback=$(PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
            -t -c "SELECT migration_name FROM $MIGRATION_TABLE WHERE status = 'applied' AND applied_at > (
                SELECT applied_at FROM $MIGRATION_TABLE WHERE migration_name = '$target_migration'
            ) ORDER BY applied_at DESC;" 2>/dev/null)
    elif [[ -n "$batch_number" ]]; then
        log "INFO" "Rolling back batch: $batch_number"
        
        # Get migrations from specific batch (in reverse order)
        local migrations_to_rollback
        migrations_to_rollback=$(PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
            -t -c "SELECT migration_name FROM $MIGRATION_TABLE WHERE status = 'applied' AND migration_batch = $batch_number ORDER BY applied_at DESC;" 2>/dev/null)
    else
        log "ERROR" "Either target migration or batch number must be specified"
        return 1
    fi
    
    if [[ -z "$migrations_to_rollback" ]]; then
        log "INFO" "No migrations to rollback"
        return 0
    fi
    
    # Create backup before rollback
    local backup_file
    if ! backup_file=$(create_backup); then
        log "ERROR" "Backup creation failed - aborting rollback"
        return 1
    fi
    
    # Rollback migrations
    local success_count=0
    local failure_count=0
    
    while IFS= read -r migration_name; do
        migration_name=$(echo "$migration_name" | xargs) # trim whitespace
        if [[ -n "$migration_name" ]]; then
            if rollback_migration "$migration_name"; then
                ((success_count++))
            else
                ((failure_count++))
                log "ERROR" "Rollback failed: $migration_name"
                break
            fi
        fi
    done <<< "$migrations_to_rollback"
    
    log "INFO" "ROLLBACK COMPLETE: $success_count rolled back, $failure_count failed"
    
    if [[ $failure_count -gt 0 ]]; then
        return 1
    fi
    
    return 0
}

# Show migration status
show_status() {
    log "INFO" "Migration Status Report"
    echo ""
    
    # Database connection info
    echo -e "${CYAN}Database Information:${NC}"
    echo "  Host: $DB_HOST:$DB_PORT"
    echo "  Database: $DB_NAME"
    echo "  User: $DB_USER"
    echo ""
    
    # Applied migrations
    echo -e "${GREEN}Applied Migrations:${NC}"
    PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
        -c "SELECT migration_name, applied_at, execution_time_ms, migration_batch FROM $MIGRATION_TABLE WHERE status = 'applied' ORDER BY applied_at;" 2>/dev/null || {
        echo "  No migration history found"
    }
    echo ""
    
    # Failed migrations
    echo -e "${RED}Failed Migrations:${NC}"
    local failed_count
    failed_count=$(PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
        -t -c "SELECT COUNT(*) FROM $MIGRATION_TABLE WHERE status = 'failed';" 2>/dev/null | xargs)
    
    if [[ "$failed_count" -gt 0 ]]; then
        PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
            -c "SELECT migration_name, applied_at, error_message FROM $MIGRATION_TABLE WHERE status = 'failed' ORDER BY applied_at;" 2>/dev/null
    else
        echo "  No failed migrations"
    fi
    echo ""
    
    # Pending migrations
    echo -e "${YELLOW}Pending Migrations:${NC}"
    local migration_files=()
    while IFS= read -r -d '' file; do
        migration_files+=("$file")
    done < <(find "$MIGRATIONS_DIR" -name "*.sql" -type f -print0 | sort -z)
    
    local applied_migrations
    applied_migrations=$(get_applied_migrations)
    local pending_count=0
    
    for migration_file in "${migration_files[@]}"; do
        local migration_name=$(basename "$migration_file" .sql)
        if ! echo "$applied_migrations" | grep -q "^$migration_name$"; then
            echo "  - $migration_name"
            ((pending_count++))
        fi
    done
    
    if [[ $pending_count -eq 0 ]]; then
        echo "  No pending migrations"
    fi
    echo ""
    
    # Statistics
    echo -e "${BLUE}Statistics:${NC}"
    echo "  Total migrations available: ${#migration_files[@]}"
    echo "  Applied migrations: $(echo "$applied_migrations" | wc -l)"
    echo "  Pending migrations: $pending_count"
    echo "  Failed migrations: $failed_count"
}

# Load configuration
load_config() {
    if [[ -f "$CONFIG_FILE" ]]; then
        source "$CONFIG_FILE"
        log "INFO" "Configuration loaded from $CONFIG_FILE"
    fi
}

# Save configuration
save_config() {
    cat > "$CONFIG_FILE" << EOF
# T002 Database Migration Configuration
DB_HOST="$DB_HOST"
DB_PORT="$DB_PORT"
DB_NAME="$DB_NAME"
DB_USER="$DB_USER"
# Note: Password should be set via environment variable DB_PASSWORD
EOF
    log "INFO" "Configuration saved to $CONFIG_FILE"
}

# Usage information
usage() {
    cat << EOF
T002 Database Schema Agent - Advanced Migration Runner

USAGE:
    $0 [COMMAND] [OPTIONS]

COMMANDS:
    migrate                 Run all pending migrations
    migrate --dry-run       Show what migrations would be applied
    rollback [TARGET]       Rollback to specific migration
    rollback --batch N      Rollback specific batch
    status                  Show migration status
    setup                   Setup migration tracking infrastructure
    config                  Configure database connection
    help                    Show this help message

OPTIONS:
    --host HOST            Database host (default: localhost)
    --port PORT            Database port (default: 5432)
    --database DB          Database name (default: pharmaflow_db)
    --user USER            Database user (default: pharmaflow_user)
    --password PASS        Database password (or set DB_PASSWORD env var)

EXAMPLES:
    # Run all pending migrations
    $0 migrate

    # Dry run to see what would be applied
    $0 migrate --dry-run

    # Rollback to specific migration
    $0 rollback 005_customer_hierarchy

    # Rollback entire batch
    $0 rollback --batch 2

    # Show current status
    $0 status

    # Setup with custom connection
    $0 --host db.example.com --user admin migrate

ENVIRONMENT VARIABLES:
    DB_HOST                Database host
    DB_PORT                Database port
    DB_NAME                Database name
    DB_USER                Database user
    DB_PASSWORD            Database password

FILES:
    $MIGRATIONS_DIR/       Migration files directory
    $BACKUP_DIR/           Database backups directory
    $LOGS_DIR/             Log files directory
    $CONFIG_FILE           Configuration file

For more information, see DEPLOYMENT_GUIDE.md
EOF
}

# Main function
main() {
    # Load configuration
    load_config
    
    # Parse command line arguments
    local command=""
    local dry_run=false
    local rollback_target=""
    local rollback_batch=""
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --host)
                DB_HOST="$2"
                shift 2
                ;;
            --port)
                DB_PORT="$2"
                shift 2
                ;;
            --database)
                DB_NAME="$2"
                shift 2
                ;;
            --user)
                DB_USER="$2"
                shift 2
                ;;
            --password)
                DB_PASSWORD="$2"
                shift 2
                ;;
            --dry-run)
                dry_run=true
                shift
                ;;
            --batch)
                rollback_batch="$2"
                shift 2
                ;;
            migrate|rollback|status|setup|config|help)
                command="$1"
                shift
                ;;
            *)
                if [[ "$command" = "rollback" && -z "$rollback_target" && -z "$rollback_batch" ]]; then
                    rollback_target="$1"
                fi
                shift
                ;;
        esac
    done
    
    # Default command
    if [[ -z "$command" ]]; then
        command="migrate"
    fi
    
    # Show header
    echo -e "${WHITE}T002 Database Schema Agent - Advanced Migration Runner${NC}"
    echo -e "${CYAN}Pharmaceutical CRM Database Migration Tool${NC}"
    echo ""
    
    # Execute command
    case "$command" in
        "migrate")
            if ! test_db_connection; then
                exit 1
            fi
            if ! setup_migration_tracking; then
                exit 1
            fi
            if ! acquire_lock; then
                exit 1
            fi
            
            # Ensure lock is released on exit
            trap 'release_lock' EXIT
            
            if run_migrations "$dry_run"; then
                log "SUCCESS" "Migration process completed successfully"
                exit 0
            else
                log "ERROR" "Migration process failed"
                exit 1
            fi
            ;;
        "rollback")
            if ! test_db_connection; then
                exit 1
            fi
            if ! acquire_lock; then
                exit 1
            fi
            
            # Ensure lock is released on exit
            trap 'release_lock' EXIT
            
            if rollback_migrations "$rollback_target" "$rollback_batch"; then
                log "SUCCESS" "Rollback completed successfully"
                exit 0
            else
                log "ERROR" "Rollback failed"
                exit 1
            fi
            ;;
        "status")
            if ! test_db_connection; then
                exit 1
            fi
            show_status
            ;;
        "setup")
            if ! test_db_connection; then
                exit 1
            fi
            if setup_migration_tracking; then
                log "SUCCESS" "Migration tracking setup completed"
                exit 0
            else
                log "ERROR" "Migration tracking setup failed"
                exit 1
            fi
            ;;
        "config")
            echo "Current configuration:"
            echo "  Host: $DB_HOST"
            echo "  Port: $DB_PORT"
            echo "  Database: $DB_NAME"
            echo "  User: $DB_USER"
            echo ""
            read -p "Save current configuration? (y/N): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                save_config
            fi
            ;;
        "help")
            usage
            ;;
        *)
            log "ERROR" "Unknown command: $command"
            usage
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"