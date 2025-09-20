# CI/CD Pipeline Documentation

## Overview

The PharmaFlow CRM uses a comprehensive CI/CD pipeline built with GitHub Actions to ensure code quality, security, and reliable deployments.

## Pipeline Stages

### 1. Code Quality Check (`lint-and-format`)
- **Purpose**: Ensures code quality and consistency
- **Actions**:
  - TypeScript compilation check
  - ESLint linting
  - Prettier code formatting validation
- **Triggers**: All push and pull request events

### 2. Security Vulnerability Scan (`security-scan`)
- **Purpose**: Identifies security vulnerabilities in dependencies
- **Actions**:
  - npm audit for known vulnerabilities
  - Security scanning with semgrep (when configured)
- **Triggers**: All push and pull request events

### 3. Test Suite (`test`)
- **Purpose**: Validates application functionality
- **Services**:
  - PostgreSQL 15 (test database)
  - Redis 7 (caching layer)
- **Test Types**:
  - Unit tests (118 tests currently passing)
  - Integration tests
  - Service tests
- **Coverage**: Generates test coverage reports
- **Dependencies**: Requires `lint-and-format` to pass

### 4. Build Application (`build`)
- **Purpose**: Compiles and packages the application
- **Actions**:
  - TypeScript compilation
  - Asset bundling
  - Artifact creation
- **Dependencies**: Requires `test` and `security-scan` to pass

### 5. Docker Image Build (`docker-build`)
- **Purpose**: Creates containerized application image
- **Actions**:
  - Multi-platform build (linux/amd64)
  - Build caching with GitHub Actions cache
  - Image tagging with commit SHA
- **Triggers**: Only on push to `main` or `develop` branches
- **Dependencies**: Requires `build` to pass

### 6. Performance Testing (`performance-test`)
- **Purpose**: Validates application performance under load
- **Actions**:
  - Performance test execution
  - Performance metrics collection
- **Triggers**: Only on push to `main` branch
- **Dependencies**: Requires `test` to pass

### 7. Deployment Readiness Check (`deploy-check`)
- **Purpose**: Validates deployment readiness
- **Actions**:
  - Final validation checks
  - Deployment summary generation
- **Triggers**: Only on push to `main` branch
- **Dependencies**: Requires `docker-build` to pass

### 8. Notification (`notify`)
- **Purpose**: Notifies team of pipeline status
- **Actions**:
  - Success/failure notifications
  - Status reporting
- **Triggers**: Always runs on `main` branch

## Environment Configuration

### Development Environment
- **File**: `.env.development`
- **Database**: Local PostgreSQL with development data
- **Features**: All features enabled for testing
- **Logging**: Debug level logging

### Test Environment
- **File**: `.env.test`
- **Database**: Isolated test database
- **Features**: Limited features for testing
- **Logging**: Error level logging only

### Production Environment
- **File**: `.env.production` (not in repo)
- **Database**: Production PostgreSQL cluster
- **Features**: Production-ready configuration
- **Logging**: Warning level logging

## Docker Configuration

### Development Setup
```bash
# Start development environment
npm run docker:dev

# Stop development environment
npm run docker:down
```

### Production Setup
```bash
# Start production environment
npm run docker:prod

# Stop production environment
npm run docker:down
```

### Docker Images
- **Base Image**: node:18-alpine
- **Security**: Non-root user (pharmaflow)
- **Health Checks**: Built-in health monitoring
- **Multi-stage**: Optimized for production

## Available Scripts

### Testing
- `npm test` - Run all tests
- `npm run test:unit` - Run unit tests only
- `npm run test:integration` - Run integration tests only
- `npm run test:coverage` - Run tests with coverage report
- `npm run test:watch` - Run tests in watch mode

### Code Quality
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

### Build and Deployment
- `npm run build` - Build application
- `npm run docker:build` - Build Docker image
- `npm run docker:run` - Run Docker container

### Security
- `npm run audit` - Check for vulnerabilities
- `npm run audit:fix` - Fix vulnerabilities automatically

## Deployment Strategy

### Staging Deployment
- **Trigger**: Push to `develop` branch
- **Environment**: Staging environment
- **Validation**: Smoke tests after deployment

### Production Deployment
- **Trigger**: Push to `main` branch
- **Environment**: Production environment
- **Strategy**: Blue-green deployment (when configured)
- **Validation**: Health checks and monitoring

## Monitoring and Alerts

### Health Checks
- Application health endpoint: `/health`
- Database connectivity checks
- External service availability

### Performance Monitoring
- Response time tracking
- Database query performance
- Memory and CPU usage

### Error Tracking
- Application error logging
- Audit trail monitoring
- Security event tracking

## Security Measures

### Vulnerability Scanning
- Automated dependency scanning
- Container image scanning
- Code quality analysis

### Secrets Management
- Environment-specific configuration
- Secure secret storage
- Access control and rotation

### Compliance
- GDPR compliance monitoring
- Audit trail maintenance
- Data encryption at rest and in transit

## Troubleshooting

### Common Issues

1. **Test Failures**
   - Check database connectivity
   - Verify environment configuration
   - Review test logs for specific errors

2. **Build Failures**
   - Verify TypeScript compilation
   - Check dependency conflicts
   - Review build logs

3. **Deployment Issues**
   - Validate environment variables
   - Check service health
   - Review deployment logs

### Debug Commands
```bash
# Check application logs
docker logs pharmaflow-app

# Check database connectivity
npm run db:check

# Run health checks
npm run test:health
```

## Best Practices

### Code Quality
- Maintain test coverage above 80%
- Follow TypeScript best practices
- Use meaningful commit messages
- Write comprehensive documentation

### Security
- Regular dependency updates
- Secure coding practices
- Environment variable validation
- Access control implementation

### Performance
- Database query optimization
- Caching strategy implementation
- Resource monitoring
- Load testing validation

### Deployment
- Blue-green deployment strategy
- Database migration automation
- Rollback procedures
- Health check validation

## Getting Started

1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd pharma-app
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Environment**
   ```bash
   cp .env.development .env
   # Edit .env with your configuration
   ```

4. **Run Tests**
   ```bash
   npm test
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

6. **Build Application**
   ```bash
   npm run build
   ```

This CI/CD pipeline ensures high-quality, secure, and reliable deployments of the PharmaFlow CRM system.