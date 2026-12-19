# Security Best Practices: Input Validation

Reference for the `security` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- SQL Injection Prevention
- XSS (Cross-Site Scripting) Prevention
- Command Injection Prevention
- Path Traversal Prevention

Input validation is the first line of defense against injection attacks. Always validate and sanitize user input on both client and server sides.

## SQL Injection Prevention

**❌ Vulnerable to SQL Injection:**

```python
# Python
def get_user(user_id):
    query = f"SELECT * FROM users WHERE id = {user_id}"
    cursor.execute(query)
```

```javascript
// JavaScript
const getUserQuery = `SELECT * FROM users WHERE id = ${userId}`;
db.query(getUserQuery);
```

**✅ Safe - Using Parameterized Queries:**

```python
# Python with parameterized queries
def get_user(user_id):
    query = "SELECT * FROM users WHERE id = ?"
    cursor.execute(query, (user_id,))
```

```javascript
// JavaScript with parameterized queries
const getUserQuery = 'SELECT * FROM users WHERE id = ?';
db.query(getUserQuery, [userId]);
```

```java
// Java with PreparedStatement
String query = "SELECT * FROM users WHERE id = ?";
PreparedStatement stmt = connection.prepareStatement(query);
stmt.setInt(1, userId);
ResultSet rs = stmt.executeQuery();
```

## XSS (Cross-Site Scripting) Prevention

**❌ Vulnerable to XSS:**

```javascript
// Directly inserting user content
element.innerHTML = userInput;
document.write(userData);
```

```python
# Flask without escaping
return f"<h1>Welcome {username}</h1>"
```

**✅ Safe - Proper Escaping:**

```javascript
// Use textContent or properly escape
element.textContent = userInput;

// Or use a sanitization library
import DOMPurify from 'dompurify';
element.innerHTML = DOMPurify.sanitize(userInput);
```

```python
# Flask with auto-escaping (default in templates)
return render_template('welcome.html', username=username)

# Or explicit escaping
from markupsafe import escape
return f"<h1>Welcome {escape(username)}</h1>"
```

```jsx
// React (auto-escapes by default)
<h1>Welcome {username}</h1>

// For HTML content, use dangerouslySetInnerHTML carefully
import DOMPurify from 'isomorphic-dompurify';
<div dangerouslySetInnerHTML={{__html: DOMPurify.sanitize(content)}} />
```

## Command Injection Prevention

**❌ Vulnerable to Command Injection:**

```python
# Python
import os
filename = request.args.get('file')
os.system(f"cat {filename}")
```

```javascript
// Node.js
const { exec } = require('child_process');
exec(`ls ${userInput}`);
```

**✅ Safe - Avoid Shell Execution:**

```python
# Python - use safe alternatives
import subprocess
result = subprocess.run(['cat', filename], capture_output=True, check=True)

# Or better, read file directly
with open(filename, 'r') as f:
    content = f.read()
```

```javascript
// Node.js - use safe alternatives
const { execFile } = require('child_process');
execFile('ls', [userInput], (error, stdout) => {
  // Process output
});

// Or use fs module for file operations
const fs = require('fs').promises;
const content = await fs.readFile(filename, 'utf8');
```

## Path Traversal Prevention

**❌ Vulnerable to Path Traversal:**

```python
# Python
filepath = os.path.join('/uploads', request.args.get('file'))
with open(filepath, 'r') as f:
    return f.read()
```

**✅ Safe - Validate and Normalize Paths:**

```python
# Python
import os
from pathlib import Path

UPLOAD_DIR = Path('/uploads').resolve()
filename = request.args.get('file')

# Normalize and validate path
filepath = (UPLOAD_DIR / filename).resolve()
if not filepath.is_relative_to(UPLOAD_DIR):
    raise ValueError("Invalid file path")

with open(filepath, 'r') as f:
    return f.read()
```

```javascript
// Node.js
const path = require('path');
const UPLOAD_DIR = path.resolve('/uploads');

const filepath = path.resolve(UPLOAD_DIR, filename);
if (!filepath.startsWith(UPLOAD_DIR)) {
  throw new Error('Invalid file path');
}
```
