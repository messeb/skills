# Security Best Practices: API Security

Reference for the `security` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- Rate Limiting
- CORS Configuration
- CSRF Protection
- API Authentication

## Rate Limiting

**✅ Implement Rate Limiting:**

```javascript
// Express.js
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Stricter limits for sensitive endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true
});

app.post('/api/login', authLimiter, loginHandler);
```

## CORS Configuration

**❌ Insecure CORS:**

```javascript
// Allow all origins
app.use(cors({ origin: '*' }));
```

**✅ Secure CORS:**

```javascript
const cors = require('cors');

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://example.com',
      'https://app.example.com'
    ];

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400 // 24 hours
};

app.use(cors(corsOptions));
```

## CSRF Protection

**✅ CSRF Token Implementation:**

```javascript
// Express.js
const csrf = require('csurf');
const csrfProtection = csrf({ cookie: true });

app.use(csrfProtection);

// Provide CSRF token to client
app.get('/api/csrf-token', (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

// Require CSRF token for state-changing operations
app.post('/api/data', csrfProtection, (req, res) => {
  // Process request
});
```

```python
# Flask
from flask_wtf.csrf import CSRFProtect

csrf = CSRFProtect(app)

# Exempt API endpoints if using token auth
@csrf.exempt
@app.route('/api/login', methods=['POST'])
def login():
    # Use other authentication
    pass
```

## API Authentication

**✅ Bearer Token Authentication:**

```javascript
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

app.get('/api/protected', authenticateToken, (req, res) => {
  res.json({ data: 'Protected data', user: req.user });
});
```
