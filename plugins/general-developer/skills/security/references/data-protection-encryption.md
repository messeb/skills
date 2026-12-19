# Security Best Practices: Data Protection & Encryption

Reference for the `security` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Encryption at Rest

**✅ Encrypting Sensitive Data:**

```python
# Python - using cryptography library
from cryptography.fernet import Fernet

# Generate key (store securely, e.g., in key management service)
key = Fernet.generate_key()
cipher = Fernet(key)

# Encrypt
sensitive_data = "user's SSN or credit card"
encrypted = cipher.encrypt(sensitive_data.encode())

# Decrypt
decrypted = cipher.decrypt(encrypted).decode()
```

```javascript
// Node.js - using crypto module
const crypto = require('crypto');

const algorithm = 'aes-256-gcm';
const key = crypto.randomBytes(32); // Store securely

function encrypt(text) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const authTag = cipher.getAuthTag();

  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex')
  };
}

function decrypt(encrypted, iv, authTag) {
  const decipher = crypto.createDecipheriv(
    algorithm,
    key,
    Buffer.from(iv, 'hex')
  );

  decipher.setAuthTag(Buffer.from(authTag, 'hex'));

  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}
```

## Encryption in Transit (TLS/HTTPS)

**✅ Enforce HTTPS:**

```javascript
// Express.js - redirect HTTP to HTTPS
app.use((req, res, next) => {
  if (req.header('x-forwarded-proto') !== 'https' && process.env.NODE_ENV === 'production') {
    res.redirect(`https://${req.header('host')}${req.url}`);
  } else {
    next();
  }
});
```

```python
# Flask - enforce HTTPS
from flask_talisman import Talisman

app = Flask(__name__)
Talisman(app, force_https=True)
```

**✅ TLS Configuration (Node.js):**

```javascript
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('private-key.pem'),
  cert: fs.readFileSync('certificate.pem'),
  // Use strong TLS settings
  minVersion: 'TLSv1.3',
  ciphers: 'TLS_AES_256_GCM_SHA384:TLS_AES_128_GCM_SHA256'
};

https.createServer(options, app).listen(443);
```
