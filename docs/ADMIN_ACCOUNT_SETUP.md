# ADMINISTRATIVE ACCOUNT SETUP GUIDE
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  

---

## 1. Administrative Account Provisioning

Administrative accounts cannot be registered via the web interface. To create or reset an administrator account:

```powershell
node --experimental-strip-types scripts/bootstrap-admin.ts
```

### Default Founder Superadmin:
- **Email:** `founder@kaamsetu.in`
- **Role:** `SUPER_ADMIN`
- **Storage:** `packages/database/data/administrators.json`
- **Security:** PBKDF2-HMAC-SHA512 (100,000 iterations)

### Logging In:
Navigate to:
```
http://localhost:3001/admin/login
```
Enter your administrative email and password to access the platform command center.
