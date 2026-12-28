# Password Strength Checker

A responsive, privacy-first password strength checker built with **HTML, CSS, and vanilla JavaScript**.

**Live demo:** https://fares-ghanem059.github.io/password-strength-checker-/

## Features

- Live password strength estimate and visual meter.
- Checklist for length, uppercase/lowercase letters, numbers, and symbols.
- Basic detection of common words (including swaps such as `P@ssw0rd`), years, repeated parts, and predictable sequences.
- Strong password generator powered by the browser's Web Crypto API.
- Show/hide and copy controls.
- Responsive interface for desktop and mobile.
- Passwords are analyzed in the browser only; there is no backend, network submission, or password storage.

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

No build tools or dependencies are required.

## Important security note

The displayed score is an educational heuristic, not a formal security guarantee or cryptographic audit. This project does **not** query breached-password databases and cannot determine whether a password has been exposed elsewhere. Use a unique password for every account and consider a reputable password manager and multi-factor authentication.

## Project structure

```text
password-strength-checker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Built with

- HTML5
- CSS3
- JavaScript
- Web Crypto API

---

Created by **Fares M. K. Ghanem**.
