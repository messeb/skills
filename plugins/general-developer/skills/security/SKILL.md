---
description: Security best practices — input validation, authentication, encryption, OWASP Top 10, secrets management, API security, and an audit checklist for reviewing code. Use when writing or reviewing code that handles input, identity, secrets or sensitive data, and for security audits.
---

# Security Best Practices

---

## Input Validation

Full rules and examples: [`references/input-validation.md`](references/input-validation.md). Read it when the task touches this area.

Covers: SQL Injection Prevention; XSS (Cross-Site Scripting) Prevention; Command Injection Prevention; Path Traversal Prevention.

---

## Authentication & Authorization

Full rules and examples: [`references/authentication-authorization.md`](references/authentication-authorization.md). Read it when the task touches this area.

Covers: Password Hashing; JWT Best Practices; Session Management; OAuth2 Implementation; Authorization Patterns.

---

## Data Protection & Encryption

Full rules and examples: [`references/data-protection-encryption.md`](references/data-protection-encryption.md). Read it when the task touches this area.

Covers: Encryption at Rest; Encryption in Transit (TLS/HTTPS).

---

## OWASP Top 10 Vulnerabilities

Full rules and examples: [`references/owasp-top-10-vulnerabilities.md`](references/owasp-top-10-vulnerabilities.md). Read it when the task touches this area.

Covers: A01:2021 – Broken Access Control; A02:2021 – Cryptographic Failures; A03:2021 – Injection; A04:2021 – Insecure Design; A05:2021 – Security Misconfiguration; A06:2021 – Vulnerable Components; A07:2021 – Authentication Failures; A08:2021 – Software and Data Integrity Failures; A09:2021 – Security Logging Failures; A10:2021 – Server-Side Request Forgery (SSRF).

---

## Secrets Management

Full rules and examples: [`references/secrets-management.md`](references/secrets-management.md). Read it when the task touches this area.

Covers: Environment Variables; Key Rotation; Secret Stores.

---

## API Security

Full rules and examples: [`references/api-security.md`](references/api-security.md). Read it when the task touches this area.

Covers: Rate Limiting; CORS Configuration; CSRF Protection; API Authentication.

---

## Dependency Security

### Package Auditing

When auditing a codebase, run the ecosystem's audit tool and report its output. Do not judge a version vulnerable or safe from memory; advisories change daily. In an audit, `npm audit fix` and similar commands change the lockfile, so run them only when the user asked for fixes.

**✅ Regular Security Audits:**

```bash
# Node.js
npm audit
npm audit fix

# Python
pip-audit
# or
safety check

# Ruby
bundle audit
```

### Version Pinning

**✅ Lock File Usage:**

```bash
# Node.js - commit package-lock.json
npm ci  # Use in CI/CD for reproducible builds

# Python - use requirements.txt with versions
pip freeze > requirements.txt

# Or use pipenv/poetry for lock files
pipenv lock
poetry lock
```

### Automated Dependency Updates

**✅ Dependabot Configuration (.github/dependabot.yml):**

Keep Dependabot to at most one open PR: all ecosystems and all update types join a single `multi-ecosystem-groups` entry. Dependabot security updates ignore that group and open extra PRs, so keep them off in the repository settings, keep Dependabot **alerts** on, and act on urgent alerts by hand instead of waiting for the weekly PR. The settings commands, trade-offs and anti-patterns live in `general-developer:github-repo`; the shape:

```yaml
version: 2

multi-ecosystem-groups:
  all-dependencies:
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 1

updates:
  - package-ecosystem: "npm"        # repeat per ecosystem, always in the group
    directory: "/"
    patterns: ["*"]
    multi-ecosystem-group: "all-dependencies"

  - package-ecosystem: "github-actions"
    directory: "/"
    patterns: ["*"]
    multi-ecosystem-group: "all-dependencies"
```

---

## Security Headers

**✅ Essential Security Headers:**

```javascript
// Express.js - using Helmet
const helmet = require('helmet');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xssFilter: true,
  noSniff: true,
  ieNoOpen: true,
  hidePoweredBy: true
}));
```

```python
# Flask - using Flask-Talisman
from flask_talisman import Talisman

csp = {
    'default-src': "'self'",
    'script-src': ["'self'", "'unsafe-inline'"],
    'style-src': ["'self'", "'unsafe-inline'"],
}

Talisman(app, content_security_policy=csp, force_https=True)
```

---

## Logging & Monitoring

**✅ Security Event Logging:**

```python
import logging
import json
from datetime import datetime

class SecurityLogger:
    def __init__(self):
        self.logger = logging.getLogger('security')
        handler = logging.FileHandler('security.log')
        handler.setFormatter(logging.Formatter('%(message)s'))
        self.logger.addHandler(handler)
        self.logger.setLevel(logging.INFO)

    def log_event(self, event_type, user_id=None, ip_address=None, details=None):
        event = {
            'timestamp': datetime.utcnow().isoformat(),
            'event_type': event_type,
            'user_id': user_id,
            'ip_address': ip_address,
            'details': details
        }
        self.logger.info(json.dumps(event))

security_logger = SecurityLogger()

# Log security events
@app.route('/api/login', methods=['POST'])
def login():
    username = request.json.get('username')
    password = request.json.get('password')

    user = authenticate(username, password)

    if user:
        security_logger.log_event(
            'login_success',
            user_id=user.id,
            ip_address=request.remote_addr,
            details={'username': username}
        )
    else:
        security_logger.log_event(
            'login_failure',
            ip_address=request.remote_addr,
            details={'username': username, 'reason': 'invalid_credentials'}
        )

    # Continue with login logic
```

---

## Audit Checklist

When reviewing a codebase for security issues:

### Input & Output

- [ ] All user input validated on server side
- [ ] SQL queries use parameterized statements
- [ ] HTML output properly escaped
- [ ] File paths validated against traversal
- [ ] Command execution avoided or properly sanitized

### Authentication & Authorization

- [ ] Passwords hashed with bcrypt/Argon2 (12+ rounds)
- [ ] JWT tokens have expiration (15min for access, 7d for refresh)
- [ ] Session cookies have secure, httpOnly, sameSite flags
- [ ] Rate limiting on authentication endpoints
- [ ] Authorization checked for every protected resource
- [ ] Multi-factor authentication supported for sensitive operations

### Data Protection

- [ ] Sensitive data encrypted at rest
- [ ] HTTPS enforced in production
- [ ] TLS 1.3 used (minimum TLS 1.2)
- [ ] Strong encryption algorithms (AES-256, RSA-2048+)
- [ ] Database credentials encrypted
- [ ] Backup data encrypted

### API Security

- [ ] CORS configured with specific origins
- [ ] CSRF protection enabled for state-changing operations
- [ ] Rate limiting configured
- [ ] API authentication required
- [ ] Input validation on all endpoints
- [ ] Error messages don't leak sensitive information

### Secrets Management Checklist

- [ ] No hardcoded secrets in code
- [ ] Environment variables used for configuration
- [ ] .env files in .gitignore
- [ ] Secret rotation mechanism in place
- [ ] Production secrets in secure vault

### Dependencies

- [ ] Dependencies regularly audited (npm audit, pip-audit)
- [ ] Versions pinned in lock files
- [ ] Automated dependency updates configured
- [ ] Only necessary dependencies included

### Security Headers Checklist

- [ ] Content-Security-Policy configured
- [ ] Strict-Transport-Security enabled
- [ ] X-Content-Type-Options: nosniff
- [ ] X-Frame-Options: DENY or SAMEORIGIN
- [ ] Referrer-Policy configured

### Logging & Monitoring Checklist

- [ ] Security events logged (login attempts, access denials)
- [ ] Sensitive data excluded from logs
- [ ] Log rotation configured
- [ ] Monitoring alerts for suspicious activity
- [ ] Audit trail for sensitive operations
