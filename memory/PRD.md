# Weed Wizard - Product Requirements Document

## Original Problem Statement
Rebuild and improve weedwizard.nl - a cannabis strain guide for the Dutch Wietexperiment in Groningen. Add AI-powered strain recommendations, advanced filtering, and easy content management.

## User Personas
1. **Cannabis Enthusiast** - Looking for detailed strain info, effects, THC levels
2. **First-time User** - Needs guidance on what to try based on mood/preferences  
3. **Site Admin** - Needs to easily add/update strains without technical knowledge

## Core Requirements (Static)
- Strain catalog with images, THC/CBD%, effects, grower info
- Hash product catalog
- Search and filter functionality
- AI chatbot for recommendations
- Admin panel for CRUD operations
- Mobile-responsive design
- Match original weedwizard.nl branding (amber colors, logo)

## What's Been Implemented (Jan 2026)
- [x] Full React frontend with dark theme + amber accents
- [x] FastAPI backend with MongoDB
- [x] Imported 37 strains + 10 hash from user's Wix CSV
- [x] Advanced filtering (type, grower, THC%, effects)
- [x] AI Weed Wizard chatbot using GPT-5.2 via Emergent LLM key
- [x] Admin panel with add/edit/delete for strains and hash
- [x] User's custom logo integrated
- [x] Warm amber color scheme matching original site

## Backlog (Prioritized)
### P0 (Critical)
- None currently

### P1 (High Priority)
- User accounts and authentication
- User reviews/ratings for strains
- Coffeeshop locations and menus

### P2 (Nice to Have)
- Strain comparison tool
- "Strain of the Week" featured rotation
- Grower profile pages
- Blog/news section

## Tech Stack
- Frontend: React 19, Tailwind CSS, Lucide icons
- Backend: FastAPI, Motor (async MongoDB)
- Database: MongoDB
- AI: OpenAI GPT-5.2 via emergentintegrations
