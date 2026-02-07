# LocalBuddy - PRD

## Original Problem Statement
User wants to add an admin page to their LocalBuddy website (GitHub: https://github.com/venkatsai056/localbuddy.git). Admin page accessible only with specific credentials (email + phone + password). Dashboard shows customer and vendor counts, names, registration dates, and contact details.

## Architecture
- **Backend**: FastAPI + MongoDB (Motor async driver)
- **Frontend**: React + Tailwind CSS + Radix UI + Craco
- **Auth**: JWT-based (both user auth and admin auth)

## User Personas
1. **Customers** - Food hunters discovering local vendors
2. **Vendors** - Food shop owners managing their profiles
3. **Admin** - Site owner managing and monitoring registrations

## Core Requirements
- Admin login with email (paspuletivenkatasai@gmail.com), phone (7995781862), password verification
- Admin dashboard with customer/vendor counts
- Customer table: name, email, registration date
- Vendor table: name, shop name, email, phone, address, registration date, status
- Dark theme for admin pages

## What's Been Implemented (Feb 7, 2026)
- [x] Admin login endpoint (`POST /api/admin/login`) with email+phone+password validation
- [x] Admin dashboard endpoint (`GET /api/admin/dashboard`) with customer/vendor data
- [x] Admin JWT token with role-based access control
- [x] AdminLogin page (dark theme, `/admin/login`)
- [x] AdminDashboard page (dark theme, `/admin/dashboard`) with stats cards and tabbed tables
- [x] Navbar hidden on admin pages
- [x] All tests passed (100% backend + frontend)

## Prioritized Backlog
- P1: Real SMS OTP verification for admin login (Twilio integration)
- P1: Admin ability to activate/deactivate vendors
- P2: Export customer/vendor data as CSV
- P2: Search/filter functionality in admin tables
- P3: Admin activity logs

## Next Tasks
- Add OTP verification via SMS for enhanced admin security
- Add admin actions (ban/unban users, manage vendors)
