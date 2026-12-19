# Security Best Practices: Secrets Management

Reference for the `security` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Environment Variables

**❌ Hardcoded Secrets:**

```python
# Never commit secrets to code
API_KEY = "sk-abc123xyz789"
DATABASE_URL = "postgresql://user:password@localhost/db"
```

**✅ Use Environment Variables:**

```python
# Python
import os
from dotenv import load_dotenv

load_dotenv()  # Load from .env file in development

API_KEY = os.getenv('API_KEY')
if not API_KEY:
    raise ValueError("API_KEY environment variable not set")

DATABASE_URL = os.getenv('DATABASE_URL')
```

**.env file (never commit this):**

```text
API_KEY=sk-abc123xyz789
DATABASE_URL=postgresql://user:password@localhost/db
```

**.gitignore:**

```text
.env
.env.local
.env.*.local
```

## Key Rotation

**✅ Implement Key Rotation:**

```python
class KeyManager:
    def __init__(self):
        self.current_key = os.getenv('ENCRYPTION_KEY_CURRENT')
        self.previous_keys = [
            os.getenv('ENCRYPTION_KEY_PREVIOUS_1'),
            os.getenv('ENCRYPTION_KEY_PREVIOUS_2')
        ]

    def encrypt(self, data):
        # Always encrypt with current key
        return encrypt_with_key(data, self.current_key)

    def decrypt(self, encrypted_data):
        # Try current key first
        try:
            return decrypt_with_key(encrypted_data, self.current_key)
        except DecryptionError:
            # Try previous keys
            for key in self.previous_keys:
                try:
                    # Decrypt with old key and re-encrypt with current
                    data = decrypt_with_key(encrypted_data, key)
                    return self.encrypt(data)  # Re-encrypt
                except DecryptionError:
                    continue
            raise ValueError("Unable to decrypt data")
```

## Secret Stores

**✅ Use Secret Management Services:**

```python
# AWS Secrets Manager
import boto3

def get_secret(secret_name):
    client = boto3.client('secretsmanager')
    response = client.get_secret_value(SecretId=secret_name)
    return response['SecretString']

DATABASE_PASSWORD = get_secret('prod/database/password')
```

```python
# HashiCorp Vault
import hvac

client = hvac.Client(url='https://vault.example.com')
client.token = os.getenv('VAULT_TOKEN')

secret = client.secrets.kv.v2.read_secret_version(path='database/config')
DATABASE_PASSWORD = secret['data']['data']['password']
```
