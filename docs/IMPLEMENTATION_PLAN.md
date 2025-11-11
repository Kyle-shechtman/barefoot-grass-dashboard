# Barefoot Grass Dashboard - Implementation Plan

## Project Overview
A live, smart dashboard for a lawn care company built with Next.js deployed on Vercel. The dashboard displays real-time sales, cancellations, and production metrics from the RealGreen API.

**Client Requirements (3 Key Sections):**
1. Sales vs Cancels Performance (Accounts + Revenue)
2. Cancel Reason Classification + Technician Attribution
3. Production by Technician (Revenue Based)

---

## Technical Stack

### Frontend
- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui
- **State Management:** React Query (for data fetching) / SWR alternative
- **Charts/Visualization:** Recharts or Chart.js

### Backend
- **Server:** Next.js API Routes
- **Authentication:** API key in backend only (environment variables)
- **Data Source:** RealGreen API (v01)
- **Caching Strategy:** Fresh data fetch nightly

### Deployment
- **Host:** Vercel
- **Cron Jobs:** Vercel built-in cron (or EasyCron as fallback)
- **Environment Variables:** Vercel dashboard

---

## Architecture

```
┌─────────────────────────────────────────┐
│     Vercel Hosted Next.js App           │
│  ┌──────────────────────────────────┐   │
│  │   Frontend (React Components)    │   │
│  │  - Dashboard Layout              │   │
│  │  - Charts & Tables               │   │
│  │  - Timeframe Selectors           │   │
│  └──────────────────────────────────┘   │
│            ↓                             │
│  ┌──────────────────────────────────┐   │
│  │   API Routes (/api/*)            │   │
│  │  - /dashboard/sales-cancels      │   │
│  │  - /dashboard/cancels-reason     │   │
│  │  - /dashboard/production-tech    │   │
│  │  - /cron/refresh-nightly         │   │
│  └──────────────────────────────────┘   │
│            ↓                             │
│  ┌──────────────────────────────────┐   │
│  │   Data Cache Layer (In-Memory)   │   │
│  │  - Last updated timestamp        │   │
│  │  - Current metrics snapshot      │   │
│  └──────────────────────────────────┘   │
└─────────────────────────────────────────┘
              ↓
    ┌─────────────────────┐
    │  RealGreen API      │
    │ (External Service)  │
    └─────────────────────┘
```

---

## Data Flow

### Nightly Refresh Flow
1. **Vercel Cron Job** triggers at midnight (or configurable time)
2. **API Route** (`/api/cron/refresh-nightly`) is called
3. **RealGreen API Client** makes 3 key API calls:
   - `/Reporting/Financial/NewSaleCancels` → Sales & cancel metrics
   - `/Reporting/CancelStatisticsByReason` → Cancel breakdown
   - `/Reporting/Production/BySalesPerson` → Production by technician
4. **Data Processing**:
   - Format and normalize data
   - Aggregate company totals
   - Enrich with technician info (see below)
5. **Cache Storage**:
   - Store latest snapshot in memory/session
   - Timestamp last refresh
6. **Dashboard Access**:
   - Users fetch data via API routes (serves cached data)
   - Data remains fresh for 24 hours until next refresh

### User Request Flow
1. User loads dashboard
2. Client fetches from `/api/dashboard/sales-cancels`
3. API route returns cached data + last refresh timestamp
4. Dashboard renders with timeframe selectors (Today/Week/Month/YTD)
5. User can manually refresh (optional feature for Phase 2)

---

## API Integration Details

### RealGreen Endpoints Mapping

#### 1. Sales vs Cancels Performance
**Primary Endpoint:** `GET /Reporting/Financial/NewSaleCancels`
- Returns aggregated sales & cancel metrics
- Parameters: apiKey (header)
- Check if endpoint returns timeframe breakdowns (Today/Week/Month/YTD) or if we need to query `/Reporting/Sales/ByEmployee` + `/Reporting/CancelStatisticsByReason` for more granular data

**Fallback/Enrichment:**
- `/Reporting/Sales/ByEmployee` → Detailed sales data
- `/Reporting/Sales/ByEmployee/Summary` → Sales summary
- Aggregate by timeframe if not provided by NewSaleCancels

**Dashboard Display:**
| Timeframe | Sales Count | Sales Revenue | Cancel Count | Cancel Revenue |
|---|---|---|---|---|
| Today | - | - | - | - |
| This Week | - | - | - | - |
| This Month | - | - | - | - |
| Year-to-Date | - | - | - | - |

#### 2. Cancel Reason Classification + Technician Attribution
**Primary Endpoints:**
- `GET /Reporting/CancelStatisticsByReason` → Cancel breakdown by reason type
- `GET /CancelReason` → List all cancel reason types
- `GET /Employee` or `/Employee/Simple` → Technician/employee names

**Data Enrichment Strategy:**
1. Get cancellation stats from `/Reporting/CancelStatisticsByReason`
2. For technician attribution, need to explore:
   - Does `/Reporting/CancelStatisticsByReason` return customer IDs?
   - If yes: Query `/CallLog/Customer/{customerId}` for last service before cancellation
   - If no: May need to query individual cancelled customers via `/Customer` API
3. Link service history to technician via `/CallLog` response data
4. Aggregate: Technician + Reason → Cancel Count

**Potential Limitation:** If API doesn't return granular data, may need POST request or additional query parameters

**Dashboard Display:**
| Technician | Reason Type | Cancel Count |
|---|---|---|
| John Smith | Poor Quality | 3 |
| Jane Doe | Switched Provider | 4 |

#### 3. Production by Technician
**Primary Endpoint:** `GET /Reporting/Production/BySalesPerson`
- Returns production revenue broken down by employee/technician
- Verify it includes: Week-to-Date, Month-to-Date, Year-to-Date
- Verify it includes company total aggregations

**Enrichment Options:**
- `/Reporting/Production/ByProgram` → Production by service program (add program filter to technician view)
- `/Reporting/Production/ByService` → Production by service type
- `/Program/Revenue` → Additional revenue data if needed

**Dashboard Display:**
```
WEEK-TO-DATE PRODUCTION
Tech 1: $5,000
Tech 2: $4,200
Company Total: $45,000

MONTH-TO-DATE PRODUCTION
(Same format)

YEAR-TO-DATE PRODUCTION
(Same format)
```

---

## Available RealGreen API Endpoints Summary

**Reporting Endpoints (Data):**
- `/Reporting/Financial/NewSaleCancels` ⭐ Primary for sales/cancels
- `/Reporting/CancelStatisticsByReason` ⭐ Primary for cancel breakdown
- `/Reporting/Production/BySalesPerson` ⭐ Primary for production by technician
- `/Reporting/Sales/ByEmployee` - Sales detailed data
- `/Reporting/Sales/ByEmployee/Summary` - Sales summary
- `/Reporting/Production/ByProgram` - Production by service program
- `/Reporting/Production/ByService` - Production by service type

**Supporting Endpoints (Enrichment):**
- `/Employee` or `/Employee/Simple` - Get technician names/IDs
- `/CancelReason` - List all cancel reason types
- `/CallLog/Customer/{customerId}` - Service history for technician attribution
- `/Customer/{id}` - Customer details
- `/Program/Revenue` - Additional revenue data

⭐ = Critical for MVP

---

## Project Structure

```
barefoot-grass-dashboard/
├── docs/
│   ├── IMPLEMENTATION_PLAN.md
│   ├── cilent-email.md
│   ├── proposal.md
│   └── api/
│       └── api-doc.json
│
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx (main dashboard)
│   │   ├── api/
│   │   │   ├── cron/
│   │   │   │   └── refresh-nightly.ts
│   │   │   └── dashboard/
│   │   │       ├── sales-cancels.ts
│   │   │       ├── cancels-reason.ts
│   │   │       └── production-tech.ts
│   │   └── components/
│   │       ├── Dashboard.tsx
│   │       ├── SalesCancelsSection.tsx
│   │       ├── CancelReasonSection.tsx
│   │       ├── ProductionTechSection.tsx
│   │       └── common/
│   │           ├── Card.tsx
│   │           ├── TimeframeSelector.tsx
│   │           └── LoadingState.tsx
│   │
│   ├── lib/
│   │   ├── realgreenClient.ts (API wrapper)
│   │   ├── cache.ts (in-memory cache)
│   │   ├── types.ts (TypeScript interfaces)
│   │   └── utils.ts (helper functions)
│   │
│   └── styles/
│       └── globals.css
│
├── .env.local (gitignored - local development)
├── .env.example (template for env vars)
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── package.json
└── README.md
```

---

## Implementation Phases

### Phase 1: Foundation & Data Layer (3-4 days)

**Tasks:**
1. Initialize Next.js project with TypeScript + Tailwind
2. Setup environment variables and .env.local
3. Create RealGreen API wrapper service with:
   - API key management
   - Error handling & retry logic
   - Type definitions for responses
4. Implement in-memory cache system:
   - Store last refresh timestamp
   - Store latest metric snapshots
   - Expose getter/setter methods
5. Create base API routes structure:
   - `/api/dashboard/sales-cancels`
   - `/api/dashboard/cancels-reason`
   - `/api/dashboard/production-tech`
6. Setup nightly cron job endpoint: `/api/cron/refresh-nightly`
7. Test API routes manually (Postman/curl)

**Deliverables:**
- ✅ Next.js app runs locally
- ✅ RealGreen API calls work with proper auth
- ✅ Data is cached and served via API routes
- ✅ Cron endpoint triggers refresh

---

### Phase 2: Dashboard UI (3-4 days)

**Tasks:**
1. Create base dashboard layout
   - Header with last refresh timestamp
   - Three-column or stacked section layout
   - Responsive design for mobile/tablet

2. Build Sales vs Cancels section:
   - Timeframe selector (Today/Week/Month/YTD)
   - Side-by-side comparison cards
   - Display: Count + Revenue for each
   - Visual indicators (✓ sales, ✗ cancels)

3. Build Cancel Reason section:
   - Table or grouped display
   - Columns: Technician | Reason | Count
   - Sort by count (descending)
   - Color coding by reason type

4. Build Production by Technician section:
   - Timeframe selector (Week/Month/YTD)
   - Table with technician names and revenue
   - Highlight company total row
   - Sortable columns

5. Add common components:
   - Card wrapper with consistent styling
   - Loading states for data fetching
   - Error states with fallback UI
   - Last refresh timestamp indicator

6. Connect UI to API routes:
   - Fetch data on component mount
   - Handle loading/error states
   - Display data with proper formatting

**Deliverables:**
- ✅ Dashboard is fully functional and responsive
- ✅ All three sections display data correctly
- ✅ Timeframe selectors work
- ✅ Professional UI with Tailwind + shadcn/ui

---

### Phase 3: Technician Attribution Logic (2-3 days)

**Tasks:**
1. Analyze RealGreen API for customer service history access
   - Test `/CallLog/Customer/{customerId}` endpoint
   - Understand response structure
   - Determine how to identify "last service before cancellation"

2. Implement technician attribution service:
   - Fetch cancelled customers from cancel stats
   - For each cancel, query service history
   - Find last service date (before cancellation date)
   - Extract technician/employee ID
   - Build mapping: Tech → Cancellation Count

3. Enrich cancel reason data:
   - Merge technician info with cancel reason data
   - Handle cases where technician info unavailable
   - Test with real data from RealGreen

4. Update `/api/dashboard/cancels-reason` to include technician data

**Deliverables:**
- ✅ Cancel reason section shows technician attribution
- ✅ Technician → Cancel Count is accurate
- ✅ Handles edge cases gracefully

---

### Phase 4: Polish & Monitoring (1-2 days)

**Tasks:**
1. Error handling & edge cases:
   - RealGreen API down → Show cached data with warning
   - Missing technician data → Show "Unknown" gracefully
   - Empty result sets → Show "No data available"

2. Performance optimization:
   - Cache API responses on client-side (SWR)
   - Implement request deduplication
   - Optimize bundle size

3. Setup monitoring:
   - Log all API calls to RealGreen (timestamp, duration, success/fail)
   - Alert if cron job fails
   - Track cache freshness

4. Documentation:
   - API route documentation
   - Environment setup guide
   - Deployment instructions to Vercel

5. Testing:
   - Manual testing with live data
   - Verify cron job execution
   - Test all timeframe filters

**Deliverables:**
- ✅ Production-ready dashboard
- ✅ Monitoring in place
- ✅ Deployment ready for Vercel

---

## Technical Decisions & Rationale

### In-Memory Cache vs Database
- **Decision:** In-memory cache (using Vercel KV optional)
- **Rationale:**
  - Fresh data only fetched once per night (nightly refresh only)
  - No need for historical tracking yet
  - Simpler infrastructure (no database to maintain)
  - Vercel Serverless Functions can use in-memory storage between requests
  - If more persistence needed later, can add PostgreSQL + Vercel Postgres

### No WebSockets
- **Decision:** REST API polling + server-side caching
- **Rationale:**
  - Nightly refresh only (not continuous streaming)
  - Less infrastructure complexity
  - Easier to deploy on Vercel
  - Client can optionally refresh UI manually
  - WebSockets would be overkill for 24-hour refresh cycle

### Technician Attribution Strategy
- **Challenge:** RealGreen API doesn't directly link cancellations to technicians
- **Solution:** Query service history for each cancelled customer
- **Implementation:**
  1. Get cancellations from `/Reporting/CancelStatisticsByReason`
  2. Extract customer IDs from cancellations
  3. For each customer, call `/CallLog/Customer/{customerId}`
  4. Find last service before cancellation date
  5. Map to technician from service record
  6. Aggregate by technician + reason
- **Performance:** Run during nightly refresh (not real-time on page load)

### No Login Required
- **Security Consideration:**
  - API key stored securely in Vercel env vars
  - Dashboard is internal-only (assume trusted network)
  - Can add IP whitelisting in future if needed
  - If public facing later, add authentication layer

---

## Environment Variables

```
# .env.local (local development only - NOT committed)
REALGEEN_API_KEY=your_api_key_here
REALGEEN_API_BASE_URL=https://api.realgreen.com/

# Vercel Dashboard (production)
# Same variables configured in Vercel project settings
```

---

## Cron Job Setup

### Vercel Native Cron
```json
// vercel.json
{
  "crons": [
    {
      "path": "/api/cron/refresh-nightly",
      "schedule": "0 0 * * *"
    }
  ]
}
```

**Schedule:** `0 0 * * *` = Every day at midnight UTC
- Adjustable based on business timezone needs

### Fallback: External Cron Service
If Vercel cron has issues, use EasyCron.com:
- External service monitors and hits the endpoint
- More reliable for critical jobs
- Can setup multiple schedules if needed

---

## API Response Types (TypeScript Interfaces)

```typescript
// Sales & Cancels
interface SalesCancelsData {
  today: { salesCount: number; salesRevenue: number; cancelCount: number; cancelRevenue: number };
  thisWeek: { salesCount: number; salesRevenue: number; cancelCount: number; cancelRevenue: number };
  thisMonth: { salesCount: number; salesRevenue: number; cancelCount: number; cancelRevenue: number };
  yearToDate: { salesCount: number; salesRevenue: number; cancelCount: number; cancelRevenue: number };
  lastRefresh: string; // ISO timestamp
}

// Cancel Reasons with Technician
interface CancelReasonData {
  reasons: Array<{
    reasonType: string;
    technician: string;
    count: number;
    revenue: number;
  }>;
  lastRefresh: string;
}

// Production by Technician
interface ProductionData {
  weekToDate: Array<{ technician: string; revenue: number }>;
  monthToDate: Array<{ technician: string; revenue: number }>;
  yearToDate: Array<{ technician: string; revenue: number }>;
  companyTotals: {
    weekToDate: number;
    monthToDate: number;
    yearToDate: number;
  };
  lastRefresh: string;
}
```

---

## Success Criteria

- ✅ Dashboard loads without errors
- ✅ All three sections display correct data from RealGreen API
- ✅ Timeframe filters (Today/Week/Month/YTD) work correctly
- ✅ Technician attribution is accurate
- ✅ Nightly cron job refreshes data automatically
- ✅ Dashboard is responsive (mobile/tablet/desktop)
- ✅ Handles API errors gracefully
- ✅ Last refresh timestamp is accurate and displayed
- ✅ Deployed successfully to Vercel

---

## Open Questions for Clarification (API Deep Dive Needed)

### Critical Questions (Block Implementation if Unclear)

1. **NewSaleCancels Endpoint Response Structure:**
   - Does `/Reporting/Financial/NewSaleCancels` return timeframe breakdowns (Today/Week/Month/YTD)?
   - What are the exact response field names?
   - Are date range parameters required? What format?

2. **CancelStatisticsByReason Response:**
   - Does it return customer IDs or just reason + count?
   - Can we use it to identify which specific customers cancelled?
   - Does it include employee/technician ID in response?

3. **CallLog Customer Endpoint:**
   - Returns service history in what format? (list of services with dates and technician IDs?)
   - How to identify "last service before cancellation"?
   - Does it return technician/employee information?

4. **Production/BySalesPerson Endpoint:**
   - Does it return Week-to-Date, Month-to-Date, Year-to-Date as separate fields or need manual calculation?
   - Does it include company total or do we need to sum all technicians?
   - What date range parameters does it accept?

### Next Steps

**Before Phase 1 Coding:**
1. Test each primary endpoint with sample API key
2. Document actual response structures
3. Verify date filtering capabilities
4. Confirm employee/technician name field names
5. Test technician attribution logic with real cancellation data

---

## Next Steps

1. **Review this plan** - feedback on structure, timeline, or approach
2. **Clarify open questions** above
3. **Get RealGreen API test credentials** (if not already available)
4. **Approve Phase 1 tasks** and begin implementation
5. **Weekly check-ins** to validate assumptions against actual API responses

