# One Nation One Health Record – ABHA Integrated Platform (Next.js + React)

An academic frontend demonstration of a unified, consent-driven digital healthcare portal inspired by India's **Ayushman Bharat Health Account (ABHA)** ecosystem, migrated from React + Vite to **Next.js App Router**.

> **Academic Disclaimer:** This is a 100% frontend-only academic project using React in-memory state and fictional sample data. It does **not** connect to real government ABHA / ABDM APIs or any backend database.

## Features
- **5 Role-Based Portals:** Patient, Doctor, Pharmacy, Laboratory, and Administrator dashboards.
- **Simulated ABHA Consent Engine:** Providers must request scoped patient consent before viewing records, prescriptions, or lab reports. Patients can approve, reject, or revoke permissions anytime.
- **Create New Patient Record (`/records/new`):** Authorized doctors can create new patient medical records with full validation, optional linked e-prescriptions, and automatic patient registration.
- **Live In-Memory State:** Notifications, dispensing statuses, lab parameter results, user CRUD, and audit logs update dynamically across roles.

## Demo Credentials
| Role | Email | Password | Simulated ABHA / Registry ID |
|---|---|---|---|
| Patient | `patient@demo.com` | `patient123` | `91-4820-7315-2094` |
| Doctor | `doctor@demo.com` | `doctor123` | `HPR-27-8841-3029` |
| Pharmacy | `pharmacy@demo.com` | `pharmacy123` | `HFR-PHM-4410-908` |
| Laboratory | `lab@demo.com` | `lab123` | `HFR-LAB-8820-519` |
| Admin | `admin@demo.com` | `admin123` | `ABDM-ADM-0001-99` |

*(Simulated ABHA OTP for ABHA ID login: `123456`)*

## Running Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.
https://one-nation-one-health-record.vercel.app/
