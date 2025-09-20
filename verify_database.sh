#!/bin/bash

# T002 Database Schema Agent - Comprehensive Verification and Testing Script
# Pharmaceutical CRM Database Validation Tool for DGDA Compliance
# Created for Bangladesh Pharmaceutical Industry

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
readonly LOGS_DIR="$SCRIPT_DIR/logs"
readonly REPORTS_DIR="$SCRIPT_DIR/reports"

# Default database configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-pharmaflow_db}"
DB_USER="${DB_USER:-pharmaflow_user}"
DB_PASSWORD="${DB_PASSWORD:-secure_password_change_me}"

# Test counters
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0
WARNING_TESTS=0

# Initialize directories
mkdir -p "$LOGS_DIR" "$REPORTS_DIR"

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
        "PASS") echo -e "${GREEN}[PASS]${NC} $message" ;;
        "FAIL") echo -e "${RED}[FAIL]${NC} $message" ;;
    esac
    
    echo "[$timestamp] [$level] $message" >> "$LOGS_DIR/verification.log"
}

# Test result tracking
test_result() {
    local test_name="$1"
    local result="$2"
    local message="${3:-}"
    
    ((TOTAL_TESTS++))
    
    case "$result" in
        "PASS")
            ((PASSED_TESTS++))
            log "PASS" "$test_name: $message"
            ;;
        "FAIL")
            ((FAILED_TESTS++))
            log "FAIL" "$test_name: $message"
            ;;
        "WARN")
            ((WARNING_TESTS++))
            log "WARN" "$test_name: $message"
            ;;
    esac
}

# Execute SQL query and return result
execute_query() {
    local query="$1"
    local description="${2:-SQL query}"
    
    if result=$(PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
        -t -c "$query" 2>/dev/null); then
        echo "$result" | xargs # trim whitespace
        return 0
    else
        log "ERROR" "Failed to execute: $description"
        return 1
    fi
}

# Database connectivity test
test_connectivity() {
    log "INFO" "Testing database connectivity..."
    
    if PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT 1;" &>/dev/null; then
        test_result "Database Connectivity" "PASS" "Successfully connected to $DB_NAME"
        
        # Get database version
        local version=$(execute_query "SELECT version();" "PostgreSQL version")
        log "INFO" "PostgreSQL Version: $version"
        
        return 0
    else
        test_result "Database Connectivity" "FAIL" "Cannot connect to database"
        return 1
    fi
}

# Test schema existence and structure
test_schema_structure() {
    log "INFO" "Testing schema structure..."
    
    # Expected schemas
    local expected_schemas=("pharma" "audit" "compliance" "reporting" "test")
    
    for schema in "${expected_schemas[@]}"; do
        local exists=$(execute_query "SELECT COUNT(*) FROM information_schema.schemata WHERE schema_name = '$schema';" "Schema check")
        if [[ "$exists" = "1" ]]; then
            test_result "Schema Existence" "PASS" "Schema '$schema' exists"
        else
            test_result "Schema Existence" "FAIL" "Schema '$schema' not found"
        fi
    done
    
    # Test table counts in each schema
    for schema in "${expected_schemas[@]}"; do
        local table_count=$(execute_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '$schema';" "Table count")
        if [[ "$table_count" -gt 0 ]]; then
            test_result "Schema Tables" "PASS" "Schema '$schema' has $table_count tables"
        else
            test_result "Schema Tables" "WARN" "Schema '$schema' has no tables"
        fi
    done
}

# Test pharmaceutical companies table
test_pharmaceutical_companies() {
    log "INFO" "Testing pharmaceutical companies table..."
    
    # Check table structure
    local table_exists=$(execute_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'pharma' AND table_name = 'pharmaceutical_companies';" "Table check")
    if [[ "$table_exists" = "1" ]]; then
        test_result "Pharmaceutical Companies Table" "PASS" "Table exists"
        
        # Check required columns
        local required_columns=("company_id" "company_name" "registration_number" "license_number" "company_type" "establishment_date")
        for column in "${required_columns[@]}"; do
            local column_exists=$(execute_query "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'pharma' AND table_name = 'pharmaceutical_companies' AND column_name = '$column';" "Column check")
            if [[ "$column_exists" = "1" ]]; then
                test_result "Company Table Column" "PASS" "Column '$column' exists"
            else
                test_result "Company Table Column" "FAIL" "Column '$column' missing"
            fi
        done
        
        # Test constraints
        local constraints=$(execute_query "SELECT COUNT(*) FROM information_schema.table_constraints WHERE table_schema = 'pharma' AND table_name = 'pharmaceutical_companies';" "Constraints check")
        test_result "Company Table Constraints" "PASS" "$constraints constraints defined"
        
    else
        test_result "Pharmaceutical Companies Table" "FAIL" "Table not found"
    fi
}

# Test user management system
test_user_management() {
    log "INFO" "Testing user management system..."
    
    # Check users table
    local users_table=$(execute_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'pharma' AND table_name = 'users';" "Users table check")
    if [[ "$users_table" = "1" ]]; then
        test_result "Users Table" "PASS" "Table exists"
        
        # Test user roles enum
        local role_enum=$(execute_query "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'pharma' AND table_name = 'users' AND column_name = 'role' AND udt_name = 'user_role_enum';" "Role enum check")
        if [[ "$role_enum" = "1" ]]; then
            test_result "User Role Enum" "PASS" "Role enum properly configured"
        else
            test_result "User Role Enum" "FAIL" "Role enum not found or misconfigured"
        fi
        
        # Test password encryption
        local encryption_column=$(execute_query "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'pharma' AND table_name = 'users' AND column_name = 'password_hash';" "Password encryption check")
        if [[ "$encryption_column" = "1" ]]; then
            test_result "Password Security" "PASS" "Password hash column exists"
        else
            test_result "Password Security" "FAIL" "Password hash column missing"
        fi
        
    else
        test_result "Users Table" "FAIL" "Users table not found"
    fi
}

# Test customer hierarchy system
test_customer_hierarchy() {
    log "INFO" "Testing customer hierarchy system..."
    
    # Check customer types table
    local customer_types=$(execute_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'pharma' AND table_name = 'customer_types';" "Customer types table")
    if [[ "$customer_types" = "1" ]]; then
        test_result "Customer Types Table" "PASS" "Table exists"
        
        # Check for required customer types
        local distributor_type=$(execute_query "SELECT COUNT(*) FROM pharma.customer_types WHERE type_name = 'Distributor';" "Distributor type check")
        local retailer_type=$(execute_query "SELECT COUNT(*) FROM pharma.customer_types WHERE type_name = 'Retailer';" "Retailer type check")
        local hospital_type=$(execute_query "SELECT COUNT(*) FROM pharma.customer_types WHERE type_name = 'Hospital';" "Hospital type check")
        
        if [[ "$distributor_type" -gt 0 && "$retailer_type" -gt 0 && "$hospital_type" -gt 0 ]]; then
            test_result "Customer Type Data" "PASS" "All required customer types present"
        else
            test_result "Customer Type Data" "WARN" "Some customer types may be missing"
        fi
    else
        test_result "Customer Types Table" "FAIL" "Customer types table not found"
    fi
    
    # Check customers table with hierarchy
    local customers_table=$(execute_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'pharma' AND table_name = 'customers';" "Customers table")
    if [[ "$customers_table" = "1" ]]; then
        test_result "Customers Table" "PASS" "Table exists"
        
        # Check hierarchy columns
        local parent_column=$(execute_query "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'pharma' AND table_name = 'customers' AND column_name = 'parent_customer_id';" "Parent hierarchy check")
        if [[ "$parent_column" = "1" ]]; then
            test_result "Customer Hierarchy" "PASS" "Hierarchy support enabled"
        else
            test_result "Customer Hierarchy" "FAIL" "Hierarchy columns missing"
        fi
    else
        test_result "Customers Table" "FAIL" "Customers table not found"
    fi
}

# Test DGDA compliance system
test_dgda_compliance() {
    log "INFO" "Testing DGDA compliance system..."
    
    # Check DGDA submissions table
    local dgda_table=$(execute_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'compliance' AND table_name = 'dgda_submissions';" "DGDA submissions table")
    if [[ "$dgda_table" = "1" ]]; then
        test_result "DGDA Submissions Table" "PASS" "Table exists"
        
        # Test DGDA license validation function
        local validation_function=$(execute_query "SELECT COUNT(*) FROM information_schema.routines WHERE routine_schema = 'compliance' AND routine_name = 'validate_dgda_license';" "DGDA validation function")
        if [[ "$validation_function" = "1" ]]; then
            test_result "DGDA Validation Function" "PASS" "Function exists"
            
            # Test function execution
            local function_test=$(execute_query "SELECT compliance.validate_dgda_license('DGDA-TEST123-2024');" "DGDA function test")
            if [[ "$function_test" = "t" ]]; then
                test_result "DGDA Function Execution" "PASS" "Function executes correctly"
            else
                test_result "DGDA Function Execution" "WARN" "Function returned unexpected result"
            fi
        else
            test_result "DGDA Validation Function" "FAIL" "Validation function not found"
        fi
        
        # Check submission status enum
        local status_enum=$(execute_query "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'compliance' AND table_name = 'dgda_submissions' AND column_name = 'submission_status';" "Submission status enum")
        if [[ "$status_enum" = "1" ]]; then
            test_result "DGDA Status Enum" "PASS" "Status tracking properly configured"
        else
            test_result "DGDA Status Enum" "FAIL" "Status enum missing"
        fi
        
    else
        test_result "DGDA Submissions Table" "FAIL" "DGDA submissions table not found"
    fi
    
    # Test compliance score calculation
    local compliance_function=$(execute_query "SELECT COUNT(*) FROM information_schema.routines WHERE routine_schema = 'compliance' AND routine_name = 'calculate_compliance_score';" "Compliance score function")
    if [[ "$compliance_function" = "1" ]]; then
        test_result "Compliance Score Function" "PASS" "Function exists"
    else
        test_result "Compliance Score Function" "FAIL" "Compliance score function not found"
    fi
}

# Test audit trail system
test_audit_system() {
    log "INFO" "Testing audit trail system..."
    
    # Check audit tables
    local audit_table=$(execute_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'audit' AND table_name = 'logged_actions';" "Audit table")
    if [[ "$audit_table" = "1" ]]; then
        test_result "Audit Table" "PASS" "Logged actions table exists"
        
        # Check audit triggers
        local trigger_count=$(execute_query "SELECT COUNT(*) FROM information_schema.triggers WHERE trigger_schema = 'pharma';" "Audit triggers")
        if [[ "$trigger_count" -gt 0 ]]; then
            test_result "Audit Triggers" "PASS" "$trigger_count audit triggers configured"
        else
            test_result "Audit Triggers" "WARN" "No audit triggers found"
        fi
        
        # Test audit function
        local audit_function=$(execute_query "SELECT COUNT(*) FROM information_schema.routines WHERE routine_schema = 'audit' AND routine_name = 'log_action';" "Audit function")
        if [[ "$audit_function" = "1" ]]; then
            test_result "Audit Function" "PASS" "Audit logging function exists"
        else
            test_result "Audit Function" "FAIL" "Audit logging function not found"
        fi
        
    else
        test_result "Audit Table" "FAIL" "Audit table not found"
    fi
    
    # Test audit partitioning
    local partition_function=$(execute_query "SELECT COUNT(*) FROM information_schema.routines WHERE routine_schema = 'audit' AND routine_name = 'create_monthly_partition';" "Partition function")
    if [[ "$partition_function" = "1" ]]; then
        test_result "Audit Partitioning" "PASS" "Partition management function exists"
    else
        test_result "Audit Partitioning" "WARN" "Partition management not configured"
    fi
}

# Test security implementation
test_security() {
    log "INFO" "Testing security implementation..."
    
    # Check row-level security policies
    local rls_policies=$(execute_query "SELECT COUNT(*) FROM pg_policies WHERE schemaname IN ('pharma', 'compliance');" "RLS policies")
    if [[ "$rls_policies" -gt 0 ]]; then
        test_result "Row Level Security" "PASS" "$rls_policies RLS policies configured"
    else
        test_result "Row Level Security" "WARN" "No RLS policies found"
    fi
    
    # Check encryption functions
    local encryption_function=$(execute_query "SELECT COUNT(*) FROM information_schema.routines WHERE routine_schema = 'pharma' AND routine_name = 'encrypt_sensitive_data';" "Encryption function")
    if [[ "$encryption_function" = "1" ]]; then
        test_result "Data Encryption" "PASS" "Encryption function exists"
        
        # Test encryption
        local encryption_test=$(execute_query "SELECT length(pharma.encrypt_sensitive_data('test_data'));" "Encryption test")
        if [[ "$encryption_test" -gt 10 ]]; then
            test_result "Encryption Function Test" "PASS" "Encryption working correctly"
        else
            test_result "Encryption Function Test" "FAIL" "Encryption not working properly"
        fi
    else
        test_result "Data Encryption" "FAIL" "Encryption function not found"
    fi
    
    # Check sensitive data table
    local sensitive_table=$(execute_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'pharma' AND table_name = 'sensitive_pharma_data';" "Sensitive data table")
    if [[ "$sensitive_table" = "1" ]]; then
        test_result "Sensitive Data Storage" "PASS" "Sensitive data table exists"
    else
        test_result "Sensitive Data Storage" "FAIL" "Sensitive data table not found"
    fi
}

# Test performance and indexing
test_performance() {
    log "INFO" "Testing performance and indexing..."
    
    # Check indexes on critical tables
    local pharma_indexes=$(execute_query "SELECT COUNT(*) FROM pg_indexes WHERE schemaname = 'pharma';" "Pharma schema indexes")
    if [[ "$pharma_indexes" -gt 10 ]]; then
        test_result "Database Indexing" "PASS" "$pharma_indexes indexes in pharma schema"
    else
        test_result "Database Indexing" "WARN" "Limited indexing found ($pharma_indexes indexes)"
    fi
    
    # Test query performance on key tables
    local start_time=$(date +%s%3N)
    execute_query "SELECT COUNT(*) FROM pharma.pharmaceutical_companies;" "Performance test" >/dev/null
    local end_time=$(date +%s%3N)
    local query_time=$((end_time - start_time))
    
    if [[ $query_time -lt 1000 ]]; then
        test_result "Query Performance" "PASS" "Count query executed in ${query_time}ms"
    elif [[ $query_time -lt 2000 ]]; then
        test_result "Query Performance" "WARN" "Count query took ${query_time}ms (acceptable but monitor)"
    else
        test_result "Query Performance" "FAIL" "Count query took ${query_time}ms (too slow)"
    fi
    
    # Check for missing indexes on foreign keys
    local fk_without_index=$(execute_query "
        SELECT COUNT(*)
        FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
        WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema IN ('pharma', 'compliance')
        AND NOT EXISTS (
            SELECT 1 FROM pg_indexes 
            WHERE schemaname = tc.table_schema 
            AND tablename = tc.table_name 
            AND indexdef LIKE '%' || kcu.column_name || '%'
        );" "Missing FK indexes")
    
    if [[ "$fk_without_index" = "0" ]]; then
        test_result "Foreign Key Indexing" "PASS" "All foreign keys are indexed"
    else
        test_result "Foreign Key Indexing" "WARN" "$fk_without_index foreign keys without indexes"
    fi
}

# Test business logic functions
test_business_logic() {
    log "INFO" "Testing business logic functions..."
    
    # Test trade license validation
    local trade_license_function=$(execute_query "SELECT COUNT(*) FROM information_schema.routines WHERE routine_schema = 'pharma' AND routine_name = 'validate_trade_license';" "Trade license function")
    if [[ "$trade_license_function" = "1" ]]; then
        test_result "Trade License Function" "PASS" "Function exists"
        
        # Test function execution
        local license_test=$(execute_query "SELECT pharma.validate_trade_license('TL-12345678-2024');" "Trade license test")
        if [[ "$license_test" = "t" ]]; then
            test_result "Trade License Validation" "PASS" "Function executes correctly"
        else
            test_result "Trade License Validation" "WARN" "Function returned unexpected result"
        fi
    else
        test_result "Trade License Function" "FAIL" "Trade license function not found"
    fi
    
    # Test customer hierarchy functions
    local hierarchy_function=$(execute_query "SELECT COUNT(*) FROM information_schema.routines WHERE routine_schema = 'pharma' AND routine_name = 'get_customer_hierarchy';" "Customer hierarchy function")
    if [[ "$hierarchy_function" = "1" ]]; then
        test_result "Customer Hierarchy Function" "PASS" "Function exists"
    else
        test_result "Customer Hierarchy Function" "FAIL" "Customer hierarchy function not found"
    fi
    
    # Test pharmaceutical specific validations
    local validation_functions=$(execute_query "SELECT COUNT(*) FROM information_schema.routines WHERE routine_schema = 'pharma' AND routine_name LIKE 'validate_%';" "Validation functions")
    if [[ "$validation_functions" -gt 0 ]]; then
        test_result "Validation Functions" "PASS" "$validation_functions validation functions found"
    else
        test_result "Validation Functions" "WARN" "No validation functions found"
    fi
}

# Test data integrity
test_data_integrity() {
    log "INFO" "Testing data integrity..."
    
    # Check foreign key constraints
    local fk_constraints=$(execute_query "SELECT COUNT(*) FROM information_schema.table_constraints WHERE constraint_type = 'FOREIGN KEY' AND table_schema IN ('pharma', 'compliance');" "Foreign key constraints")
    if [[ "$fk_constraints" -gt 0 ]]; then
        test_result "Foreign Key Constraints" "PASS" "$fk_constraints foreign key constraints"
    else
        test_result "Foreign Key Constraints" "WARN" "No foreign key constraints found"
    fi
    
    # Check unique constraints
    local unique_constraints=$(execute_query "SELECT COUNT(*) FROM information_schema.table_constraints WHERE constraint_type = 'UNIQUE' AND table_schema IN ('pharma', 'compliance');" "Unique constraints")
    if [[ "$unique_constraints" -gt 0 ]]; then
        test_result "Unique Constraints" "PASS" "$unique_constraints unique constraints"
    else
        test_result "Unique Constraints" "WARN" "No unique constraints found"
    fi
    
    # Check not null constraints
    local not_null_columns=$(execute_query "SELECT COUNT(*) FROM information_schema.columns WHERE is_nullable = 'NO' AND table_schema IN ('pharma', 'compliance');" "Not null constraints")
    if [[ "$not_null_columns" -gt 0 ]]; then
        test_result "Not Null Constraints" "PASS" "$not_null_columns not-null columns"
    else
        test_result "Not Null Constraints" "WARN" "No not-null constraints found"
    fi
    
    # Test referential integrity
    local orphaned_records=$(execute_query "
        SELECT COUNT(*) FROM (
            SELECT 'customers' as table_name, COUNT(*) as orphans
            FROM pharma.customers c
            LEFT JOIN pharma.customer_types ct ON c.customer_type_id = ct.type_id
            WHERE ct.type_id IS NULL
            UNION ALL
            SELECT 'dgda_submissions', COUNT(*)
            FROM compliance.dgda_submissions ds
            LEFT JOIN pharma.pharmaceutical_companies pc ON ds.company_id = pc.company_id
            WHERE pc.company_id IS NULL
        ) orphan_check WHERE orphans > 0;" "Orphaned records")
    
    if [[ "$orphaned_records" = "0" ]]; then
        test_result "Referential Integrity" "PASS" "No orphaned records found"
    else
        test_result "Referential Integrity" "FAIL" "Orphaned records detected"
    fi
}

# Test system health
test_system_health() {
    log "INFO" "Testing system health..."
    
    # Check database size
    local db_size=$(execute_query "SELECT pg_size_pretty(pg_database_size('$DB_NAME'));" "Database size")
    test_result "Database Size" "PASS" "Current size: $db_size"
    
    # Check connection limits
    local max_connections=$(execute_query "SHOW max_connections;" "Max connections")
    local current_connections=$(execute_query "SELECT COUNT(*) FROM pg_stat_activity WHERE datname = '$DB_NAME';" "Current connections")
    
    if [[ "$current_connections" -lt $((max_connections / 2)) ]]; then
        test_result "Connection Usage" "PASS" "$current_connections/$max_connections connections"
    else
        test_result "Connection Usage" "WARN" "$current_connections/$max_connections connections (high usage)"
    fi
    
    # Check for deadlocks
    local deadlocks=$(execute_query "SELECT deadlocks FROM pg_stat_database WHERE datname = '$DB_NAME';" "Deadlock count")
    if [[ "$deadlocks" = "0" ]]; then
        test_result "Deadlock Analysis" "PASS" "No deadlocks detected"
    else
        test_result "Deadlock Analysis" "WARN" "$deadlocks deadlocks recorded"
    fi
    
    # Check table bloat
    local bloated_tables=$(execute_query "
        SELECT COUNT(*) FROM (
            SELECT schemaname, tablename, 
                   ROUND((CASE WHEN otta=0 THEN 0.0 ELSE relpages::float/otta END)::numeric,1) AS bloat
            FROM (
                SELECT schemaname, tablename, cc.reltuples, cc.relpages, bs,
                       CEIL((cc.reltuples*((datahdr+ma-
                         (CASE WHEN datahdr%ma=0 THEN ma ELSE datahdr%ma END))+nullhdr2+4))/(bs-20::float)) AS otta
                FROM (
                    SELECT ma,bs,schemaname,tablename,
                           (datawidth+(hdr+ma-(CASE WHEN hdr%ma=0 THEN ma ELSE hdr%ma END)))::numeric AS datahdr,
                           (maxfracsum*(nullhdr-ma-(CASE WHEN nullhdr%ma=0 THEN ma ELSE nullhdr%ma END))) AS nullhdr2
                    FROM (
                        SELECT schemaname, tablename, hdr, ma, bs,
                               SUM((1-null_frac)*avg_width) AS datawidth,
                               MAX(null_frac) AS maxfracsum,
                               hdr+(
                                 SELECT 1+COUNT(*)/8
                                 FROM pg_stats s2
                                 WHERE null_frac<>0 AND s2.schemaname = s.schemaname AND s2.tablename = s.tablename
                               ) AS nullhdr
                        FROM pg_stats s, (
                            SELECT (SELECT current_setting('block_size')::numeric) AS bs,
                                   CASE WHEN SUBSTRING(version() FROM 'PostgreSQL [0-9]+\.[0-9]+')::float >= 8.3 THEN 27 ELSE 23 END AS hdr,
                                   CASE WHEN version() ~ 'mingw32' THEN 8 ELSE 4 END AS ma
                        ) AS constants
                        WHERE schemaname IN ('pharma', 'compliance')
                        GROUP BY 1,2,3,4,5
                    ) AS foo
                ) AS rs
                JOIN pg_class cc ON cc.relname = rs.tablename
                JOIN pg_namespace nn ON cc.relnamespace = nn.oid AND nn.nspname = rs.schemaname AND nn.nspname <> 'information_schema'
            ) AS sml
            WHERE relpages > 100
        ) bloat_check WHERE bloat > 2;" "Table bloat check")
    
    if [[ "$bloated_tables" = "0" ]]; then
        test_result "Table Bloat" "PASS" "No significantly bloated tables"
    else
        test_result "Table Bloat" "WARN" "$bloated_tables tables with significant bloat"
    fi
}

# Run all tests
run_all_tests() {
    local report_file="$REPORTS_DIR/verification_report_$(date +%Y%m%d_%H%M%S).txt"
    
    # Header
    echo -e "${WHITE}T002 Database Schema Agent - Comprehensive Verification Report${NC}"
    echo -e "${CYAN}Pharmaceutical CRM Database Validation for DGDA Compliance${NC}"
    echo ""
    echo "Report generated: $(date)"
    echo "Database: $DB_NAME on $DB_HOST:$DB_PORT"
    echo "User: $DB_USER"
    echo ""
    
    # Start comprehensive testing
    test_connectivity || return 1
    test_schema_structure
    test_pharmaceutical_companies
    test_user_management
    test_customer_hierarchy
    test_dgda_compliance
    test_audit_system
    test_security
    test_performance
    test_business_logic
    test_data_integrity
    test_system_health
    
    # Generate summary
    echo ""
    echo -e "${WHITE}=== VERIFICATION SUMMARY ===${NC}"
    echo ""
    echo -e "${GREEN}Passed Tests:${NC} $PASSED_TESTS"
    echo -e "${YELLOW}Warning Tests:${NC} $WARNING_TESTS"
    echo -e "${RED}Failed Tests:${NC} $FAILED_TESTS"
    echo -e "${BLUE}Total Tests:${NC} $TOTAL_TESTS"
    echo ""
    
    # Calculate success rate
    local success_rate=$((PASSED_TESTS * 100 / TOTAL_TESTS))
    echo -e "${CYAN}Success Rate:${NC} $success_rate%"
    echo ""
    
    # Overall assessment
    if [[ $FAILED_TESTS -eq 0 ]]; then
        if [[ $WARNING_TESTS -eq 0 ]]; then
            echo -e "${GREEN}✅ OVERALL STATUS: EXCELLENT${NC}"
            echo "All tests passed successfully. Database is ready for production."
        else
            echo -e "${YELLOW}⚠️  OVERALL STATUS: GOOD${NC}"
            echo "All critical tests passed with $WARNING_TESTS warnings to review."
        fi
    elif [[ $FAILED_TESTS -le 2 ]]; then
        echo -e "${YELLOW}⚠️  OVERALL STATUS: NEEDS ATTENTION${NC}"
        echo "$FAILED_TESTS tests failed. Review and fix issues before production."
    else
        echo -e "${RED}❌ OVERALL STATUS: CRITICAL ISSUES${NC}"
        echo "$FAILED_TESTS tests failed. Significant issues need immediate attention."
    fi
    
    echo ""
    echo -e "${BLUE}Detailed logs: $LOGS_DIR/verification.log${NC}"
    echo -e "${BLUE}Report saved: $report_file${NC}"
    
    # Save report to file
    {
        echo "T002 Database Schema Agent - Verification Report"
        echo "Generated: $(date)"
        echo "Database: $DB_NAME on $DB_HOST:$DB_PORT"
        echo ""
        echo "SUMMARY:"
        echo "  Passed: $PASSED_TESTS"
        echo "  Warnings: $WARNING_TESTS"
        echo "  Failed: $FAILED_TESTS"
        echo "  Total: $TOTAL_TESTS"
        echo "  Success Rate: $success_rate%"
        echo ""
        cat "$LOGS_DIR/verification.log"
    } > "$report_file"
    
    # Return appropriate exit code
    if [[ $FAILED_TESTS -eq 0 ]]; then
        return 0
    else
        return 1
    fi
}

# Performance benchmark
run_performance_benchmark() {
    log "INFO" "Running performance benchmarks..."
    
    # Create test data if needed
    execute_query "
    INSERT INTO pharma.pharmaceutical_companies (company_name, registration_number, license_number, company_type)
    SELECT 
        'Test Company ' || generate_series,
        'REG-' || LPAD(generate_series::text, 6, '0'),
        'LIC-' || LPAD(generate_series::text, 6, '0'),
        CASE WHEN generate_series % 3 = 0 THEN 'manufacturer'
             WHEN generate_series % 3 = 1 THEN 'importer'
             ELSE 'distributor' END
    FROM generate_series(1, 1000)
    ON CONFLICT (registration_number) DO NOTHING;" "Test data creation" >/dev/null
    
    # Benchmark queries
    local queries=(
        "SELECT COUNT(*) FROM pharma.pharmaceutical_companies;"
        "SELECT * FROM pharma.pharmaceutical_companies ORDER BY company_name LIMIT 100;"
        "SELECT c.company_name, COUNT(u.user_id) FROM pharma.pharmaceutical_companies c LEFT JOIN pharma.users u ON c.company_id = u.company_id GROUP BY c.company_id, c.company_name LIMIT 50;"
        "SELECT * FROM pharma.pharmaceutical_companies WHERE company_type = 'manufacturer' AND establishment_date > '2020-01-01';"
    )
    
    echo ""
    echo -e "${CYAN}Performance Benchmark Results:${NC}"
    echo ""
    
    for i in "${!queries[@]}"; do
        local query="${queries[$i]}"
        local start_time=$(date +%s%3N)
        execute_query "$query" "Benchmark query $((i+1))" >/dev/null
        local end_time=$(date +%s%3N)
        local execution_time=$((end_time - start_time))
        
        echo "Query $((i+1)): ${execution_time}ms"
        
        if [[ $execution_time -lt 100 ]]; then
            test_result "Benchmark Query $((i+1))" "PASS" "Executed in ${execution_time}ms"
        elif [[ $execution_time -lt 500 ]]; then
            test_result "Benchmark Query $((i+1))" "WARN" "Executed in ${execution_time}ms"
        else
            test_result "Benchmark Query $((i+1))" "FAIL" "Slow execution: ${execution_time}ms"
        fi
    done
    
    # Clean up test data
    execute_query "DELETE FROM pharma.pharmaceutical_companies WHERE company_name LIKE 'Test Company %';" "Test data cleanup" >/dev/null
}

# Quick health check
quick_check() {
    echo -e "${WHITE}T002 Database Schema Agent - Quick Health Check${NC}"
    echo ""
    
    test_connectivity || return 1
    
    local essential_tables=("pharmaceutical_companies" "pharma_users" "sensitive_pharma_data" "user_permissions")
    local missing_tables=0
    
    for table in "${essential_tables[@]}"; do
        local table_exists=$(execute_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'pharma' AND table_name = '$table';" "Table check")
        if [[ "$table_exists" = "1" ]]; then
            echo -e "${GREEN}✅${NC} Table pharma.$table exists"
        else
            echo -e "${RED}❌${NC} Table pharma.$table missing"
            ((missing_tables++))
        fi
    done
    
    echo ""
    if [[ $missing_tables -eq 0 ]]; then
        echo -e "${GREEN}✅ Quick check passed - essential tables present${NC}"
        return 0
    else
        echo -e "${RED}❌ Quick check failed - $missing_tables essential tables missing${NC}"
        return 1
    fi
}

# Usage information
usage() {
    cat << EOF
T002 Database Schema Agent - Comprehensive Verification and Testing Script

USAGE:
    $0 [COMMAND] [OPTIONS]

COMMANDS:
    full                    Run comprehensive verification (default)
    quick                   Quick health check of essential components
    performance            Run performance benchmarks
    connectivity           Test database connectivity only
    schema                 Test schema structure only
    security               Test security implementation only
    dgda                   Test DGDA compliance features only
    help                   Show this help message

OPTIONS:
    --host HOST            Database host (default: localhost)
    --port PORT            Database port (default: 5432)
    --database DB          Database name (default: pharmaflow_db)
    --user USER            Database user (default: pharmaflow_user)
    --password PASS        Database password (or set DB_PASSWORD env var)

EXAMPLES:
    # Run full verification suite
    $0 full

    # Quick health check
    $0 quick

    # Test only DGDA compliance
    $0 dgda

    # Performance benchmarks
    $0 performance

    # Custom connection
    $0 --host db.example.com --user admin full

ENVIRONMENT VARIABLES:
    DB_HOST                Database host
    DB_PORT                Database port
    DB_NAME                Database name
    DB_USER                Database user
    DB_PASSWORD            Database password

OUTPUT:
    Reports: $REPORTS_DIR/
    Logs: $LOGS_DIR/verification.log

For deployment instructions, see DEPLOYMENT_GUIDE.md
EOF
}

# Main function
main() {
    local command="full"
    
    # Parse command line arguments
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
            full|quick|performance|connectivity|schema|security|dgda|help)
                command="$1"
                shift
                ;;
            *)
                echo "Unknown option: $1"
                usage
                exit 1
                ;;
        esac
    done
    
    # Execute command
    case "$command" in
        "full")
            run_all_tests
            ;;
        "quick")
            quick_check
            ;;
        "performance")
            test_connectivity || exit 1
            run_performance_benchmark
            ;;
        "connectivity")
            test_connectivity
            ;;
        "schema")
            test_connectivity || exit 1
            test_schema_structure
            ;;
        "security")
            test_connectivity || exit 1
            test_security
            ;;
        "dgda")
            test_connectivity || exit 1
            test_dgda_compliance
            ;;
        "help")
            usage
            ;;
        *)
            echo "Unknown command: $command"
            usage
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"