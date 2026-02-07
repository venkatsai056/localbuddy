# LocalBuddy - Product Requirements Document

## Project Overview
**LocalBuddy** is a platform designed to help students, migrants, and budget-conscious individuals discover affordable street food vendors nearby. The platform connects food hunters with local vendors, enabling discovery, reviews, and business growth.

## Original Problem Statement
Create a website/app where users can find good food at cheaper prices from street vendors. Both customers and vendors can use the platform - customers to discover affordable food options, and vendors to list and promote their shops.

## Tech Stack
- **Frontend**: React.js with Tailwind CSS, shadcn/ui components
- **Backend**: FastAPI (Python)
- **Database**: MongoDB (local instance in Emergent environment)
- **Maps**: OpenStreetMap/Leaflet (free)

## What's Been Implemented ✅ (Feb 7, 2026)

### Authentication System
- [x] JWT-based email/password authentication
- [x] Google OAuth integration via Emergent Auth
- [x] User type switching (customer/vendor)
- [x] Session management with cookies

### Vendor Features
- [x] Vendor registration flow
- [x] Vendor profile management
- [x] Shop visibility toggle
- [x] Vendor dashboard with stats

### Customer Features
- [x] Explore vendors with search & filters
- [x] Location-based search
- [x] Favorites system
- [x] Customer dashboard
- [x] Review & rating system

### UI/UX
- [x] Landing page with hero, features, CTAs
- [x] Light/Dark theme toggle
- [x] OpenStreetMap integration
- [x] Mobile-responsive design
- [x] "Urban Flavor" design system (Barlow Condensed + DM Sans fonts)

## Database Collections
- `users` - User accounts (customer & vendor)
- `user_sessions` - OAuth session tokens
- `vendors` - Vendor profiles
- `reviews` - User reviews
- `favorites` - User favorites

## Testing Status
- Backend: 100% (9/9 tests passed)
- Frontend: 100% (7/7 core flows tested)

## Prioritized Backlog

### P1 (High Priority)
- [ ] Menu items for vendors (food items with prices)
- [ ] Operating hours for vendors
- [ ] AI Image Enhancement for vendor photos

### P2 (Medium Priority)
- [ ] Advanced search filters (distance radius slider)
- [ ] Vendor analytics dashboard
- [ ] Review photo attachments

### P3 (Nice to Have)
- [ ] Food category browsing
- [ ] Special deals/promotions
- [ ] Multi-language support

---
*Last Updated: February 7, 2026*
