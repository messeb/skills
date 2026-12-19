# Security Best Practices: OWASP Top 10 Vulnerabilities

Reference for the `security` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- A01:2021 – Broken Access Control
- A02:2021 – Cryptographic Failures
- A03:2021 – Injection
- A04:2021 – Insecure Design
- A05:2021 – Security Misconfiguration
- A06:2021 – Vulnerable Components
- A07:2021 – Authentication Failures
- A08:2021 – Software and Data Integrity Failures
- A09:2021 – Security Logging Failures
- A10:2021 – Server-Side Request Forgery (SSRF)

## A01:2021 – Broken Access Control

**❌ Vulnerable - No Authorization Check:**

```python
@app.route('/api/users/<user_id>/profile', methods=['PUT'])
def update_profile(user_id):
    # Anyone can update any user's profile!
    user = User.query.get(user_id)
    user.update(request.json)
    return jsonify(user)
```

**✅ Secure - Proper Authorization:**

```python
@app.route('/api/users/<user_id>/profile', methods=['PUT'])
@login_required
def update_profile(user_id):
    # Verify user can only update their own profile
    if str(current_user.id) != user_id and not current_user.is_admin:
        abort(403, "Cannot update another user's profile")

    user = User.query.get_or_404(user_id)
    user.update(request.json)
    return jsonify(user)
```

## A02:2021 – Cryptographic Failures

**❌ Vulnerable - Weak Encryption:**

```python
# Using deprecated or weak algorithms
from Crypto.Cipher import DES  # Weak
import hashlib
hash = hashlib.md5(password.encode())  # Weak for passwords
```

**✅ Secure - Strong Encryption:**

```python
# Use modern, secure algorithms
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend

# AES-256
cipher = Cipher(
    algorithms.AES(key),  # 256-bit key
    modes.GCM(iv),
    backend=default_backend()
)
```

## A03:2021 – Injection

Covered in [Input Validation](input-validation.md).

## A04:2021 – Insecure Design

**✅ Secure Design Principles:**

- **Defense in Depth:** Multiple layers of security controls
- **Least Privilege:** Grant minimum necessary permissions
- **Fail Securely:** Default to secure state on errors
- **Secure by Default:** Require opt-in for insecure features

```python
# Example: Secure password reset flow
@app.route('/api/password-reset/request', methods=['POST'])
def request_password_reset():
    email = request.json.get('email')
    user = User.query.filter_by(email=email).first()

    # Don't reveal if email exists (prevent user enumeration)
    # Always show same success message

    if user:
        # Generate secure token
        token = secrets.token_urlsafe(32)

        # Store with expiration
        reset_request = PasswordReset(
            user_id=user.id,
            token_hash=hash_token(token),  # Hash the token
            expires_at=datetime.utcnow() + timedelta(hours=1)
        )
        db.session.add(reset_request)
        db.session.commit()

        # Send email with token
        send_reset_email(user.email, token)

    return jsonify({"message": "If the email exists, a reset link has been sent"})

@app.route('/api/password-reset/confirm', methods=['POST'])
def confirm_password_reset():
    token = request.json.get('token')
    new_password = request.json.get('new_password')

    # Find valid, unexpired reset request
    token_hash = hash_token(token)
    reset = PasswordReset.query.filter_by(
        token_hash=token_hash,
        used=False
    ).first()

    if not reset or reset.expires_at < datetime.utcnow():
        abort(400, "Invalid or expired token")

    # Update password
    user = User.query.get(reset.user_id)
    user.set_password(new_password)

    # Mark token as used
    reset.used = True
    db.session.commit()

    # Invalidate all sessions
    user.invalidate_sessions()

    return jsonify({"message": "Password reset successful"})
```

## A05:2021 – Security Misconfiguration

**❌ Common Misconfigurations:**

```python
# Debug mode in production
app.config['DEBUG'] = True

# Verbose error messages
app.config['PROPAGATE_EXCEPTIONS'] = True

# Default credentials
DATABASE_URL = 'postgresql://admin:admin@localhost/db'
```

**✅ Secure Configuration:**

```python
# Use environment-specific settings
app.config['DEBUG'] = os.getenv('FLASK_ENV') == 'development'

# Custom error handlers
@app.errorhandler(Exception)
def handle_error(e):
    if app.config['DEBUG']:
        raise e
    # Log error internally
    logger.error(f"Error: {e}")
    # Return generic message to user
    return jsonify({"error": "Internal server error"}), 500

# Use environment variables
DATABASE_URL = os.getenv('DATABASE_URL')
if not DATABASE_URL:
    raise ValueError("DATABASE_URL must be set")
```

## A06:2021 – Vulnerable Components

Covered in [Dependency Security](../SKILL.md#dependency-security) in `SKILL.md`.

## A07:2021 – Authentication Failures

Covered in [Authentication & Authorization](authentication-authorization.md).

**✅ Additional: Rate Limiting for Login:**

```python
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

@app.route('/api/login', methods=['POST'])
@limiter.limit("5 per minute")
def login():
    # Login logic
    pass
```

## A08:2021 – Software and Data Integrity Failures

**✅ Verify Package Integrity:**

```bash
# Python - use hash checking
pip install --require-hashes -r requirements.txt

# requirements.txt with hashes
Flask==2.3.0 \
    --hash=sha256:abc123...
```

```json
// package.json - use exact versions
{
  "dependencies": {
    "express": "4.18.2"  // Not "^4.18.2"
  }
}
```

**✅ Code Signing and Verification:**

```bash
# Git commit signing
git config --global commit.gpgsign true
git config --global user.signingkey YOUR_GPG_KEY
```

## A09:2021 – Security Logging Failures

Log authentication attempts, access denials, and sensitive operations. Never log passwords, tokens, or other secrets. See [Logging & Monitoring](../SKILL.md#logging--monitoring) for a full implementation.

## A10:2021 – Server-Side Request Forgery (SSRF)

**❌ Vulnerable to SSRF:**

```python
@app.route('/api/fetch-url')
def fetch_url():
    url = request.args.get('url')
    response = requests.get(url)  # Attacker can access internal services
    return response.content
```

**✅ Protected Against SSRF:**

```python
import ipaddress
from urllib.parse import urlparse

ALLOWED_DOMAINS = ['api.example.com', 'cdn.example.com']

def is_safe_url(url):
    try:
        parsed = urlparse(url)

        # Only allow HTTP(S)
        if parsed.scheme not in ['http', 'https']:
            return False

        # Check domain whitelist
        if parsed.hostname not in ALLOWED_DOMAINS:
            return False

        # Prevent access to private IP ranges
        ip = ipaddress.ip_address(socket.gethostbyname(parsed.hostname))
        if ip.is_private or ip.is_loopback or ip.is_link_local:
            return False

        return True
    except:
        return False

@app.route('/api/fetch-url')
def fetch_url():
    url = request.args.get('url')

    if not is_safe_url(url):
        abort(400, "Invalid URL")

    response = requests.get(url, timeout=5)
    return response.content
```
