<p align="center">
  <a href="https://davetie.tr"><img src="logo.svg" alt="Davetie logo" width="600"></a>
</p>

# Davetie

A digital invitation platform. Customers pick a template, edit the text directly on the invitation and share a link. Guests use the same link to sign the guestbook and upload photos.

**Live site: [davetie.tr](https://davetie.tr)** · [Templates](https://davetie.tr/sablonlar) · [Sample invitation](https://davetie.tr/sablon/1)

> **This is a showcase repository.** Davetie is a commercial product, so its source code is private. Here you will find the architecture, the main technical decisions and a few selected code samples.

## Screenshots

| Home | Templates |
|---|---|
| ![Home page](screenshots/home.jpg) | ![Template list](screenshots/templates.jpg) |

| Sealed invitation | After opening | Memory corner |
|---|---|---|
| ![Sealed envelope](screenshots/invitation-closed.jpg) | ![Opened invitation](screenshots/invitation-open.jpg) | ![Memory corner and schedule](screenshots/memory-corner.jpg) |

The product serves the Turkish market, so its interface is in Turkish. All names shown are demo content.

## Features

- **Templates:** more than 20 designs with music and an opening video that plays on tap
- **Editor:** text is edited on the invitation itself, not in a separate form
- **Checkout:** card payments through iyzico, bank transfer, discount codes and a free trial
- **Customer panel:** invitation editing, QR code, guestbook export as PDF and photo export as ZIP
- **Admin panel:** orders, pricing, codes, templates and a visitor chart

## Tech stack

| Area | Tools |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, CSS Modules, Framer Motion |
| Server | Server Components, Server Actions, Route Handlers |
| Data | PostgreSQL, Supabase (REST, Storage, Edge Functions), Row Level Security |
| Images and documents | sharp, pdf-lib, JSZip, qrcode |
| Infrastructure | Self-managed Linux VPS, Docker Compose |

## Architecture

```mermaid
flowchart LR
  A[Guest] --> N
  B[Customer] --> N
  C[Admin] --> N
  subgraph VPS
    N[Next.js] --> G[Supabase API]
    G --> D[(PostgreSQL)]
    G --> S[File storage]
    G --> F[Email function]
  end
  N <--> I[iyzico]
```

Sensitive writes never go straight from the browser to the database. The Next.js server validates them first.

## Technical decisions

### 1. Templates are skins, not separate pages
All templates share one invitation shell. Colors, fonts, images and opening settings live in a typed skin object and reach the shell as CSS variables.
**Why:** a fix in the shell reaches every template at once, and a new design does not need a new page.

### 2. Payments do not trust the browser
The payment callback only takes a token; the server then asks iyzico for the actual result. If a notification arrives again for a paid order, publishing and email steps do not run again.
**Why:** data coming from the browser can be changed, and payment notifications can arrive more than once.

### 3. Rate limits are counted in the database
Attempts are counted in PostgreSQL with a sliding window. A lock puts parallel requests for the same key in order.
**Why:** an in-memory counter is separate for each server instance and resets on restart.

### 4. Visitors are counted without personal data
The country comes from the device's time zone, not from the IP address. The database stores hourly totals only.
**Trade-off:** a traveler whose clock has not changed counts toward their home country. That is accurate enough to see the general trend.

### 5. Guest content has a limited lifetime
A daily job deletes messages and photos once the retention period after the event is over.
**Why:** personal photos are not kept longer than needed, and storage stays bounded.

### 6. Moving from managed services to my own server
The project started on Vercel and Supabase Cloud and later moved to my own VPS. Each new version is built and checked next to the live one before it takes over. Backups run every night and are also copied off the server.
**Trade-off:** costs and limits became predictable, but security, backups and monitoring are now my responsibility.

## Code samples

Taken from the project, with imports simplified and user-facing text translated so that each sample can be read on its own.

| Sample | What it shows |
|---|---|
| [Visitor counter](samples/visitor-counter) | Parts of a small feature from React to SQL, atomic `UPSERT`, RLS |
| [Photo validation](samples/photo-validation/validate-image.ts) | Detecting the file type from its first bytes instead of its extension |
| [Scroll reveal](samples/scroll-reveal/useScrolledIntoView.ts) | An `IntersectionObserver` hook that waits for the opening video to finish |

## License

© 2026 [burak-akyuz](https://github.com/burak-akyuz). All rights reserved. Code and images are shared for viewing only and may not be used without permission.
