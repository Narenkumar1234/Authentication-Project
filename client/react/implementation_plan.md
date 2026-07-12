# Implementation Plan: OTP and TOTP Authentication

We will add a new authentication flow for **OTP (One-Time Password)** and **TOTP (Time-based One-Time Password)** to both the Express backend and the React frontend.

---

## Technical Concept: OTP vs TOTP
1. **OTP (One-Time Password):** The server generates a random 6-digit code, stores it in the database with an expiration timestamp, and sends it to the user. For this application, we will simulate "sending" it by logging it to our sequence diagram/console so the user can copy-paste it.
2. **TOTP (Time-based One-Time Password):** Standard two-factor authentication (like Google Authenticator). The server generates a unique secret key for the user. Both the authenticator app and the server use the current time and this secret key to generate matching 6-digit codes that rotate every 30 seconds.

---

## Proposed Changes

### 1. Database Schema
We need to store:
- The temporary OTP code and its expiration timestamp for the OTP flow.
- A TOTP secret key and a boolean indicating if TOTP is enabled/verified for the user.

We will run a migration or schema update query:
```sql
ALTER TABLE users ADD COLUMN otp_code VARCHAR(6);
ALTER TABLE users ADD COLUMN otp_expires_at TIMESTAMP;
ALTER TABLE users ADD COLUMN totp_secret VARCHAR(128);
ALTER TABLE users ADD COLUMN totp_enabled BOOLEAN DEFAULT FALSE;
```

### 2. Backend API Routes (`server/index.js`)
We will add the following endpoints:
- **OTP Flow:**
  - `POST /auth/otp/request`: Generates a 6-digit code, saves it to the user's record with a 5-minute expiration, and returns success (logging the code in the terminal).
  - `POST /auth/otp/verify`: Validates the code sent by the client. If valid and not expired, logs the user in (using Session or JWT).
- **TOTP Flow:**
  - `POST /auth/totp/setup`: Generates a new TOTP secret (using `otplib` or `speakeasy`) and returns it along with a provisioning URI (for a QR code).
  - `POST /auth/totp/verify-setup`: Verifies the first code to enable/lock TOTP for the user.
  - `POST /auth/totp/login`: Authenticates the user using their email and the current TOTP token.

### 3. Frontend UI (`client/react`)
- Create a new component `OtpTotpAuth.jsx` under `client/react/src/components/otptotp/`.
- **OTP Interface:**
  - Email input field.
  - "Request OTP" button.
  - OTP Code input field and "Verify & Login" button.
- **TOTP Interface:**
  - "Setup TOTP" view showing the secret key and a QR code (using `qrcode.react`).
  - TOTP code verification field.
  - Login view with Email and TOTP Code.

---

## Verification Plan

### Automated / Manual Verification
1. **OTP Login Test:**
   - Enter email ➡️ Click "Request OTP" ➡️ View the generated OTP in the Sequence Diagram / Terminal ➡️ Type the code ➡️ Verify successful login.
2. **TOTP Setup & Login Test:**
   - Go to setup ➡️ Copy the secret key or scan the QR code using Google Authenticator ➡️ Enter the code from the app to verify/enable ➡️ Log out and log back in using the TOTP login form.
