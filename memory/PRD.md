# LocalBuddy - Product Requirements Document

## Project Overview
**LocalBuddy** is a platform designed to help students, migrants, and budget-conscious individuals discover affordable street food vendors nearby. The platform connects food hunters with local vendors, enabling discovery, reviews, and business growth.

## Original Problem Statement
Create a website/app where users can find good food at cheaper prices from street vendors. Both customers and vendors can use the platform - customers to discover affordable food options, and vendors to list and promote their shops.

## Target Users
1. **Food Hunters (Customers)**
   - Students on tight budgets
   - Migrants looking for affordable local food
   - Budget-conscious individuals

2. **Vendors**
   - Street food vendors
   - Food truck operators
   - Small food stall owners

## Core Requirements (Static)
- User authentication (Email/Password JWT + Google Social Login)
- Dual user types: Customer and Vendor
- Location-based vendor search
- Reviews and ratings system
- Maps integration (OpenStreetMap/Leaflet)
- AI Image Enhancement for vendor photos
- Light/Dark theme toggle
- Rich, mobile-responsive UI

## Tech Stack
- **Frontend**: React.js with Tailwind CSS, shadcn/ui components
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Maps**: OpenStreetMap/Leaflet (free)
- **AI**: OpenAI GPT-Image-1 via Emergent LLM Key

## What's Been Implemented ✅ (Feb 6, 2026)

### Authentication System
- [x] JWT-based email/password authentication
- [x] Google OAuth integration via Emergent Auth
- [x] User type switching (customer/vendor)
- [x] Session management with cookies

### Vendor Features
- [x] Vendor registration flow
- [x] Vendor profile management
- [x] Shop visibility toggle
- [x] AI image enhancement for shop photos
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

### Backend APIs
- [x] User auth endpoints (register, login, logout, me)
- [x] Google session processing
- [x] Vendor CRUD operations
- [x] Review CRUD operations
- [x] Favorites management
- [x] AI image enhancement endpoint

## Architecture

```
/app
├── backend/
│   ├── server.py          # FastAPI application with all endpoints
│   └── .env               # Environment variables (MongoDB, JWT, Emergent Key)
├── frontend/
│   ├── src/
│   │   ├── context/       # Auth & Theme providers
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   └── App.js         # Main router
│   └── .env               # Frontend environment variables
└── design_guidelines.json  # UI/UX design system
```

## Database Collections
- `users` - User accounts (customer & vendor)
- `user_sessions` - OAuth session tokens
- `vendors` - Vendor profiles
- `reviews` - User reviews
- `favorites` - User favorites

## Prioritized Backlog

### P0 (Critical) - Completed ✅
- [x] Core authentication
- [x] Vendor discovery & search
- [x] Reviews system
- [x] Maps integration

### P1 (High Priority)
- [ ] Menu items for vendors (food items with prices)
- [ ] Operating hours for vendors
- [ ] Photo gallery upload (multiple images)
- [ ] Push notifications for new reviews

### P2 (Medium Priority)
- [ ] Advanced search filters (distance radius slider)
- [ ] Vendor analytics dashboard
- [ ] Review photo attachments
- [ ] Share vendor via social media

### P3 (Nice to Have)
- [ ] Food category browsing
- [ ] Special deals/promotions
- [ ] Loyalty points system
- [ ] Multi-language support

## Test Coverage
- Backend: 94% (16/17 tests passed)
- Frontend: 95% (all major features working)

## Next Action Items
1. Add menu items feature for vendors
2. Implement operating hours display
3. Enhance vendor analytics
4. Add more sample data for demo

---
*Last Updated: February 6, 2026*
