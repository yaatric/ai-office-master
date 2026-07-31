# Yaatric Media Photo Studio AI OS — Project Documentation

## Project Overview
- **Project Name**: Yaatric Media Photo Studio AI OS / Yaatric Media Portal
- **Production URL**: https://yaatricmedia.com
- **GitHub Repository**: [yaatric/yaatric-media-portal](https://github.com/yaatric/yaatric-media-portal)
- **Local Codebase Path**: `C:\yaatric-editor`
- **Server Instance**: Oracle Cloud Infrastructure (OCI) ARM/AMD Compute (`137.23.48.183`)

## Architecture & Tech Stack
- **Frontend**: Next.js 16.2.11 (App Router & Turbopack), React 19, TypeScript, TailwindCSS (`#08080d`), Lucide Icons
- **State Engine**: Zustand (`photoStore.ts`, `businessStore.ts`, `projectStore.ts`)
- **Canvas Engine**: HTML5 Canvas with High-DPI scaling & 5-Layer Stack (Backdrop, Drop Shadow, Subject Cutout, Color Filter, Overlay Watermark)
- **Backend API**: Node.js & Express (Port 4000)
- **AI Cutout Worker**: Node worker with 3000ms wall-clock cap (`cutoutService.js`)
- **Database & Storage**: SQLite (`better-sqlite3`, `yaatric.db`), Session Store (`data/sessions`), Local Storage (`/uploads/photos`, `/processed/photos`)

## Deployment Architecture
- **Reverse Proxy**: Nginx SSL/TLS for `yaatricmedia.com`
- **Process Manager**: PM2 (`yaatric-backend` port 4000, `yaatric-frontend` port 3000)
- **Audit Verification**: `python verify_v4.py` (Must pass 14/14 contracts)

## Key Milestones & Task Backlog

### Pending Bug Fixes
1. [ ] **Backdrop Vault Infinite Scroll**: `BackdropLibraryModal` page 2, 3, etc.
2. [ ] **Unsplash Live API Key Integration**: `.env` configuration.
3. [ ] **Mobile Touch Pinch-to-Zoom**: Smooth canvas gesture handling.
4. [ ] **Before/After Slider Alignment**: Non-standard aspect ratio image split.

### New Features & Modules
1. [ ] **Live Razorpay / UPI Payment Gateway Modal**: 1-click popup + instant watermark removal callback.
2. [ ] **Indian Wedding & Album Sheet Exporter**: Multi-page spread generator (12x36, 12x18 spreads).
3. [ ] **Multi-Size 1-Click Batch Exporter**: Passport, Print 4x6, 5x7, 8x10, Story 9:16, Cinema 16:9.
4. [ ] **User Custom Background Library**: Upload and save custom backdrops to account vault.
5. [ ] **Studio Owner Multi-Tenant Dashboard**: Analytics for daily downloads and revenue breakdown.
