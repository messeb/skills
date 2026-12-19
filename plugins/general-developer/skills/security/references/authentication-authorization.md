# Security Best Practices: Authentication & Authorization

Reference for the `security` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- Password Hashing
- JWT Best Practices
- Session Management
- OAuth2 Implementation
- Authorization Patterns

## Password Hashing

**❌ Insecure Password Storage:**

```python
# Never store plaintext passwords
user.password = password

# Never use weak hashing
import hashlib
user.password = hashlib.md5(password.encode()).hexdigest()
```

**✅ Secure Password Hashing:**

```python
# Python - use bcrypt or Argon2
import bcrypt

# Hashing a password
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt(rounds=12))

# Verifying a password
if bcrypt.checkpw(password.encode('utf-8'), stored_hash):
    # Password correct
```

```python
# Python - using Argon2 (recommended)
from argon2 import PasswordHasher

ph = PasswordHasher()
hashed = ph.hash(password)

# Verification
try:
    ph.verify(hashed, password)
    # Password correct
except:
    # Password incorrect
```

```javascript
// Node.js - using bcrypt
const bcrypt = require('bcrypt');

// Hashing
const saltRounds = 12;
const hashed = await bcrypt.hash(password, saltRounds);

// Verification
const match = await bcrypt.compare(password, hashed);
```

## JWT Best Practices

**❌ Insecure JWT Implementation:**

```javascript
// Using 'none' algorithm
const token = jwt.sign({userId: user.id}, '', {algorithm: 'none'});

// Weak secret
const token = jwt.sign({userId: user.id}, 'secret');

// No expiration
const token = jwt.sign({userId: user.id}, process.env.JWT_SECRET);
```

**✅ Secure JWT Implementation:**

```javascript
// Node.js
const jwt = require('jsonwebtoken');

// Generate token with strong secret and expiration
const token = jwt.sign(
  { userId: user.id, role: user.role },
  process.env.JWT_SECRET, // Use strong, random secret (32+ bytes)
  {
    algorithm: 'HS256',
    expiresIn: '15m', // Short expiration for access tokens
    issuer: 'your-app-name',
    audience: 'your-app-users'
  }
);

// Verify token
try {
  const decoded = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ['HS256'],
    issuer: 'your-app-name',
    audience: 'your-app-users'
  });
  // Token valid
} catch (err) {
  // Token invalid or expired
}
```

```python
# Python
import jwt
from datetime import datetime, timedelta

# Generate token
token = jwt.encode(
    {
        'user_id': user.id,
        'role': user.role,
        'exp': datetime.utcnow() + timedelta(minutes=15),
        'iss': 'your-app-name',
        'aud': 'your-app-users'
    },
    os.environ['JWT_SECRET'],
    algorithm='HS256'
)

# Verify token
try:
    decoded = jwt.decode(
        token,
        os.environ['JWT_SECRET'],
        algorithms=['HS256'],
        issuer='your-app-name',
        audience='your-app-users'
    )
except jwt.ExpiredSignatureError:
    # Token expired
except jwt.InvalidTokenError:
    # Token invalid
```

## Session Management

**✅ Secure Session Configuration:**

```javascript
// Express.js
const session = require('express-session');
const RedisStore = require('connect-redis').default;

app.use(session({
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET, // Strong random secret
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: true, // HTTPS only
    httpOnly: true, // Prevent XSS access
    maxAge: 3600000, // 1 hour
    sameSite: 'strict' // CSRF protection
  }
}));
```

```python
# Flask
from flask import Flask
from flask_session import Session

app = Flask(__name__)
app.config['SESSION_TYPE'] = 'redis'
app.config['SESSION_PERMANENT'] = False
app.config['SESSION_USE_SIGNER'] = True
app.config['SESSION_KEY_PREFIX'] = 'session:'
app.config['SESSION_COOKIE_SECURE'] = True  # HTTPS only
app.config['SESSION_COOKIE_HTTPONLY'] = True  # Prevent XSS
app.config['SESSION_COOKIE_SAMESITE'] = 'Strict'  # CSRF protection
Session(app)
```

## OAuth2 Implementation

**✅ OAuth2 Best Practices:**

```javascript
// Use PKCE (Proof Key for Code Exchange) for public clients
const crypto = require('crypto');

// Generate code verifier and challenge
const codeVerifier = crypto.randomBytes(32).toString('base64url');
const codeChallenge = crypto
  .createHash('sha256')
  .update(codeVerifier)
  .digest('base64url');

// Authorization request
const authUrl = `${authServer}/authorize?` +
  `response_type=code&` +
  `client_id=${clientId}&` +
  `redirect_uri=${redirectUri}&` +
  `scope=${scope}&` +
  `state=${state}&` + // Prevent CSRF
  `code_challenge=${codeChallenge}&` +
  `code_challenge_method=S256`;

// Token exchange
const tokenResponse = await fetch(`${authServer}/token`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    grant_type: 'authorization_code',
    code: authorizationCode,
    redirect_uri: redirectUri,
    client_id: clientId,
    code_verifier: codeVerifier
  })
});
```

## Authorization Patterns

**✅ Role-Based Access Control (RBAC):**

```python
# Python decorator
from functools import wraps
from flask import abort

def require_role(*roles):
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not current_user.is_authenticated:
                abort(401)
            if current_user.role not in roles:
                abort(403)
            return f(*args, **kwargs)
        return decorated_function
    return decorator

@app.route('/admin/users')
@require_role('admin', 'superadmin')
def admin_users():
    # Only admins can access
    pass
```

```javascript
// Express.js middleware
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}

app.get('/admin/users', requireRole('admin', 'superadmin'), (req, res) => {
  // Only admins can access
});
```
