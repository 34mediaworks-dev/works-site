# Security notes
- Passwords: scrypt (Node crypto), random salt. MFA secrets: AES-256-GCM using `APP_SECRET`. Session tokens: random, only SHA-256 stored.
- Sessions: httpOnly, Secure (production), SameSite=Strict, 8 h, server-side revocable. Every admin page and server action calls `requireAdmin()`.
- Login: failed-attempt throttling (5/email, 20/IP per 15 min) and audit log. TOTP is mandatory; accounts without MFA cannot sign in.
- CSRF: Next.js server actions enforce same-origin; cookies are SameSite=Strict.
- XSS: React escapes output; emails escape user input; JSON-LD escapes `<`.
- SQL injection: parameterised queries via Drizzle / mysql2.
- Known gaps: no distributed rate limiting beyond DB checks; no CAPTCHA (honeypot + timing only); `x-forwarded-for` is trusted as provided by the host proxy; no file upload yet; no dependency audit has been run (needs network); no external penetration test.
