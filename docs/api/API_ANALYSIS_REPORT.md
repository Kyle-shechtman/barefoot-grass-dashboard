# RealGreen API Analysis Report
## Comprehensive Dashboard Data Integration Guide

**Analysis Date:** 2025-11-09  
**API Documentation File:** docs/api-doc.json  
**Total Available Endpoints:** 304

---

## EXECUTIVE SUMMARY

The RealGreen API provides robust reporting endpoints perfectly suited for a dashboard with 3 sections:
1. **Sales & Cancellations Dashboard** - Track new sales, cancellations, and trends
2. **Production/Revenue Dashboard** - Monitor revenue by service, program, and employee
3. **Technician/Employee Performance Dashboard** - Measure individual and team productivity

All key endpoints support:
- Date range filtering (Today, Yesterday, WeekToDate, MonthToDate, YearToDate, LastYear, or Custom)
- Multiple filter dimensions (Company, Employee, Program, Source Code, etc.)
- Both GET (query params) and POST (request body) methods
- Array-based responses with detailed breakdowns

---

## PART 1: SALES & CANCELLATIONS DASHBOARD

### 1.1 Primary Endpoint: New Sales & Cancellations Summary

**Endpoint Path:** `/Reporting/Financial/NewSaleCancels`

**HTTP Methods:** GET, POST

**Description:** Returns a summary of sales and cancel counts/amounts for specified date ranges

**Query Parameters (GET):**
```
CompanyIDs (string, comma-separated)
ProgramDefinitionIDs (string, comma-separated)
SourceCodes (string, comma-separated)
CancelReasonIDs (string, comma-separated)
SoldDateRange (enum: Today, Yesterday, WeekToDate, MonthToDate, YearToDate, LastYear, Custom)
CustomSoldDateRangeMinValue (string, ISO date format)
CustomSoldDateRangeMaxValue (string, ISO date format)
CancelDateRange (enum: same as above)
CustomCancelDateRangeMinValue (string, ISO date format)
CustomCancelDateRangeMaxValue (string, ISO date format)
apiKey (string, REQUIRED)
```

**Request Body (POST):**
```json
{
  "companyIDs": ["1", "2"],
  "programDefinitionIDs": ["100", "101"],
  "sourceCodes": ["WEB", "PHONE"],
  "cancelReasonIDs": ["1", "2"],
  "soldDateRange": "MonthToDate",
  "customSoldDateRange": {
    "minValue": "2025-01-01",
    "maxValue": "2025-12-31"
  },
  "cancelDateRange": "MonthToDate",
  "customCancelDateRange": {
    "minValue": "2025-01-01",
    "maxValue": "2025-12-31"
  }
}
```

**Response Schema: NewSaleCancels**
```json
{
  "cancelCount": 45,           // Total number of cancellations
  "cancelDollar": 12500.50,    // Total dollar amount of cancellations
  "salesCount": 150,           // Total number of new sales
  "salesDollar": 75000.00      // Total dollar amount of new sales
}
```

**Key Insights:**
- Single aggregate response (NOT an array)
- Provides both count and dollar metrics
- Supports multiple filter dimensions simultaneously
- Perfect for KPI cards showing total sales vs cancellations

---

### 1.2 Secondary Endpoint: Cancel Statistics by Reason

**Endpoint Path:** `/Reporting/CancelStatisticsByReason`

**HTTP Methods:** GET, POST

**Description:** Returns cancellation statistics broken down by cancel reason code

**Query Parameters (GET):**
```
CompanyIDs (string, comma-separated)
ProgramDefinitionIDs (string, comma-separated)
DateRange (enum: Today, Yesterday, WeekToDate, MonthToDate, YearToDate, LastYear, Custom)
CustomDateRangeMinValue (string, ISO date format)
CustomDateRangeMaxValue (string, ISO date format)
CancelCodes (string, comma-separated)
apiKey (string, REQUIRED)
```

**Request Body (POST):**
```json
{
  "companyIDs": ["1"],
  "programDefinitionIDs": ["100"],
  "dateRange": "MonthToDate",
  "customDateRange": {
    "minValue": "2025-01-01",
    "maxValue": "2025-12-31"
  },
  "cancelCodes": ["1", "2", "3"]
}
```

**Response Schema: Array[ProgramCancelReasonStatsResult]**
```json
[
  {
    "cancelCode": 1,
    "reason": "Customer Request",
    "customerCount": 25,                    // Number of customers who cancelled
    "programSpecialCount": 28,              // Number of programs/services
    "grossAmount": 8500.00,                 // Gross cancellation amount
    "netAmount": 8200.00,                   // Net cancellation amount
    "incompleteGrossAmount": 2100.00,       // Gross amount from incomplete services
    "incompleteNetAmount": 2000.00,         // Net amount from incomplete services
    "completeGrossAmount": 6400.00,         // Gross amount from completed services
    "completeNetAmount": 6200.00            // Net amount from completed services
  },
  {
    "cancelCode": 2,
    "reason": "Competitor",
    "customerCount": 15,
    "programSpecialCount": 16,
    "grossAmount": 4000.00,
    "netAmount": 3850.00,
    "incompleteGrossAmount": 1200.00,
    "incompleteNetAmount": 1150.00,
    "completeGrossAmount": 2800.00,
    "completeNetAmount": 2700.00
  }
]
```

**Key Insights:**
- Returns array of results, one per cancel reason
- Separates complete vs incomplete service revenues
- Allows tracking which cancel reasons are most costly
- Can drill down to identify trends by reason category
- NOTE: Summary says "service call response time" but actually returns cancel statistics (documentation discrepancy)

---

### 1.3 Supporting Endpoint: Cancel Reason Lookup

**Endpoint Path:** `/CancelReason`

**HTTP Methods:** GET

**Description:** Returns all cancel reason codes and descriptions in the system

**Query Parameters:**
```
apiKey (string, REQUIRED)
```

**Response Schema: Array[CancelReason]**
```json
[
  {
    "id": 1,
    "reason": "Customer Request",
    "available": true,
    "cancelCategoryID": 5
  },
  {
    "id": 2,
    "reason": "Competitor",
    "available": true,
    "cancelCategoryID": 6
  }
]
```

**Usage:** Use to populate dropdowns and build lookup table for cancel reason names

---

## PART 2: PRODUCTION/REVENUE DASHBOARD

### 2.1 Primary Endpoint: Production by Program

**Endpoint Path:** `/Reporting/Production/ByProgram`

**HTTP Methods:** GET, POST

**Description:** Returns production metrics broken down by program type

**Query Parameters (GET):**
```
DoneDateRange (enum: same DateRanges, REQUIRED)
ProductionRangeMinValue (string, ISO date)
ProductionRangeMaxValue (string, ISO date)
PaidDateMinValue (string, ISO date)
PaidDateMaxValue (string, ISO date)
DoneBy (string, comma-separated - employee IDs)
Codes (string, comma-separated - service codes)
Route (string, comma-separated - route codes)
Prepaid (boolean)
CustomerType (string)
apiKey (string, REQUIRED)
```

**Request Body (POST):**
```json
{
  "doneDateRange": "MonthToDate",
  "customDoneDateRange": {
    "minValue": "2025-01-01",
    "maxValue": "2025-12-31"
  },
  "doneBy": ["RM082421", "JD092521"],
  "codes": ["LAWN", "SHRUB"],
  "prepaid": false,
  "customerType": "Commercial",
  "route": ["R001", "R002"],
  "paidDate": {
    "minValue": "2025-01-01",
    "maxValue": "2025-12-31"
  }
}
```

**Response Schema: ProductionResult**
```json
{
  "totalServiceCount": 487,              // Total services completed
  "totalServiceSize": 2450.50,           // Total service area (sq ft or units)
  "grossAmount": 45500.00,               // Gross revenue
  "netAmount": 43200.00,                 // Net revenue after discounts
  "discountAmount": 2300.00,             // Total discounts applied
  "prepayDiscountAmount": 750.00,        // Prepay-specific discounts
  "totalHours": 256.5,                   // Total labor hours
  "productionValue": 175.85              // Production value per hour
}
```

**Key Insights:**
- Single aggregate response (NOT an array)
- Provides both operational metrics (count, hours, size) and financial metrics (revenue)
- Excellent for tracking efficiency (production value per hour)
- Can filter by specific employees, service codes, or routes
- Supports both completion date and paid date filtering

---

### 2.2 Secondary Endpoint: Production by Service

**Endpoint Path:** `/Reporting/Production/ByService`

**HTTP Methods:** GET, POST

**Description:** Returns production metrics broken down by service type

**Query Parameters & Request Body:** Same as Production/ByProgram

**Response Schema:** ProductionResult (same as above)

**Key Insights:**
- Aggregate response across all services of selected types
- Allows comparing productivity across different service offerings
- Can identify which services are most profitable per hour

---

### 2.3 Tertiary Endpoint: Production by Sales Person

**Endpoint Path:** `/Reporting/Production/BySalesPerson`

**HTTP Methods:** GET, POST

**Description:** Returns production metrics broken down by individual sales person/technician

**Query Parameters (GET):**
```
CompanyIDs (string, comma-separated)
ProgramDefinitionIDs (string, comma-separated)
EmployeeIDs (string, comma-separated)
DoneDateRange (enum: Today, Yesterday, WeekToDate, MonthToDate, YearToDate, LastYear, Custom)
CustomDoneDateRangeMinValue (string, ISO date)
CustomDoneDateRangeMaxValue (string, ISO date)
SoldDateRange (enum: same DateRanges)
CustomSoldDateRangeMinValue (string, ISO date)
CustomSoldDateRangeMaxValue (string, ISO date)
PaidDateRange (enum: same DateRanges)
CustomPaidDateRangeMinValue (string, ISO date)
CustomPaidDateRangeMaxValue (string, ISO date)
apiKey (string, REQUIRED)
```

**Request Body (POST):**
```json
{
  "companyIDs": ["1"],
  "programDefinitionIDs": ["100"],
  "employeeIDs": ["RM082421"],
  "doneDateRange": "MonthToDate",
  "customDoneDateRange": {
    "minValue": "2025-01-01",
    "maxValue": "2025-12-31"
  },
  "soldDateRange": "MonthToDate",
  "customSoldDateRange": {
    "minValue": "2025-01-01",
    "maxValue": "2025-12-31"
  },
  "paidDateRange": "MonthToDate",
  "customPaidDateRange": {
    "minValue": "2025-01-01",
    "maxValue": "2025-12-31"
  }
}
```

**Response Schema: Array[ProgramProductionBySalesPerson]**
```json
[
  {
    "employeeID": "RM082421",
    "employeeName": "Robert Martinez",
    "sales": 125,                 // Number of sales
    "grossAmount": 62500.00,      // Gross revenue
    "netAmount": 59500.00         // Net revenue
  },
  {
    "employeeID": "JD092521",
    "employeeName": "Jane Doe",
    "sales": 98,
    "grossAmount": 48900.00,
    "netAmount": 46500.00
  }
]
```

**Key Insights:**
- Returns array with one entry per salesperson
- Three separate date range filters (Done, Sold, Paid)
- Excellent for team performance comparisons
- Can filter by specific employees to drill down

---

### 2.4 Revenue Endpoint: Program Revenue Details

**Endpoint Path:** `/Program/Revenue`

**HTTP Methods:** POST

**Description:** Returns detailed revenue information for specified programs

**Request Body:**
```json
{
  "programIDs": [1001, 1002, 1003]
}
```

**Response Schema: Array[ProgramRevenue]**
```json
[
  {
    "programID": 1001,
    "grossPrice": 5000.00,
    "discountAmount": 200.00,
    "netRevenue": 4800.00
  }
]
```

**Usage:** For detailed program-level financial analysis

---

## PART 3: TECHNICIAN/EMPLOYEE PERFORMANCE DASHBOARD

### 3.1 Primary Endpoint: Sales by Employee

**Endpoint Path:** `/Reporting/Sales/ByEmployee`

**HTTP Methods:** GET, POST

**Description:** Returns detailed sales metrics broken down by individual employee and company

**Query Parameters (GET):**
```
DateRange (enum: Today, Yesterday, WeekToDate, MonthToDate, YearToDate, LastYear, Custom, REQUIRED)
CustomDateRangeMinValue (string, ISO date)
CustomDateRangeMaxValue (string, ISO date)
CompanyIDs (string, comma-separated)
EmployeeIds (string, comma-separated)
ProgramDefinitionIDs (string, comma-separated)
SourceCodes (string, comma-separated)
Prepaid (boolean)
IncludeSkippedServices (boolean)
FullOrPartial (enum: Full, Partial, or Both)
apiKey (string, REQUIRED)
```

**Request Body (POST):**
```json
{
  "dateRange": "MonthToDate",
  "customDateRange": {
    "minValue": "2025-01-01",
    "maxValue": "2025-12-31"
  },
  "companyIDs": ["1"],
  "employeeIds": ["RM082421", "JD092521"],
  "programDefinitionIDs": ["100"],
  "sourceCodes": ["WEB"],
  "prepaid": false,
  "includeSkippedServices": true,
  "fullOrPartial": "Both"
}
```

**Response Schema: Array[SalesByEmployee]**
```json
[
  {
    "employeeID": "RM082421",
    "firstName": "Robert",
    "lastInitial": "M",
    "grossSales": 65000.00,       // Gross sales amount
    "netSales": 62000.00,         // Net sales after discounts
    "companyID": 1
  },
  {
    "employeeID": "JD092521",
    "firstName": "Jane",
    "lastInitial": "D",
    "grossSales": 52500.00,
    "netSales": 50000.00,
    "companyID": 1
  }
]
```

**Key Insights:**
- Detailed breakdown by individual employee AND company
- Supports filtering by prepaid vs regular sales
- Can include/exclude skipped services in calculation
- DateRange is REQUIRED (must be specified)
- Full vs Partial sales distinction available

---

### 3.2 Secondary Endpoint: Sales by Employee Summary

**Endpoint Path:** `/Reporting/Sales/ByEmployee/Summary`

**HTTP Methods:** GET, POST

**Description:** Returns aggregated sales metrics broken down by employee (company info removed)

**Query Parameters & Request Body:** Identical to Sales/ByEmployee

**Response Schema: Array[SalesByEmployeeBase]**
```json
[
  {
    "employeeID": "RM082421",
    "firstName": "Robert",
    "lastInitial": "M",
    "grossSales": 65000.00,
    "netSales": 62000.00
  }
]
```

**Key Differences from ByEmployee:**
- No companyID field (aggregates across all companies)
- Simpler response structure
- Use when company breakdown not needed

---

### 3.3 Supporting Endpoint: Employee Lookup

**Endpoint Path:** `/Employee`

**HTTP Methods:** GET

**Description:** Returns all employees in the system

**Query Parameters:**
```
apiKey (string, REQUIRED)
```

**Response Schema: Array[Employee]**
```json
[
  {
    "id": "RM082421",
    "firstName": "Robert",
    "lastName": "Martinez",
    "email": "robert@company.com",
    "position": "Sales Representative",
    "active": true,
    "department": "Sales"
  }
]
```

**Usage:** Build employee directory, create filter options, match employee IDs to names

---

## PART 4: DATA COMBINATION STRATEGIES

### 4.1 Linking Cancellations to Technicians

**Objective:** Answer "Which technician had the highest cancellation rate?"

**Strategy:**
1. Call `/Reporting/CancelStatisticsByReason` with DateRange filter to get cancel counts
2. Call `/Reporting/Production/BySalesPerson` with matching DateRange to get technician sales counts
3. In client code, calculate cancellation rate = cancellations / (cancellations + sales)

**Challenge:** The cancel stats endpoint doesn't return employee information directly. You need to:
- Use `/Service/Search` to find which services were cancelled
- Cross-reference with technician assignments
- Or request enhanced reporting that includes technician in cancel stats

---

### 4.2 Calculating Employee Efficiency Metrics

**Objective:** Create efficiency dashboard showing "Production Value per Hour" by technician

**Combination Strategy:**
1. Call `/Reporting/Production/BySalesPerson` to get `totalHours` and `netAmount`
2. Calculate efficiency = netAmount / totalHours
3. Compare across technicians to identify top performers

**Additional Enrichment:**
- Add average size metric = totalServiceSize / totalServiceCount
- Track quality = completeNetAmount / totalNetAmount

---

### 4.3 Revenue Pipeline Analysis

**Objective:** Track revenue from new sales through completion and payment

**Combination Strategy:**
1. Call `/Reporting/Financial/NewSaleCancels` with SoldDateRange for trend line
2. Call `/Reporting/Production/ByProgram` with DoneDateRange to see what's completing
3. Use different date ranges to see lag between sale date and completion date
4. Identify stuck jobs: Sales from 3+ months ago with no completion

**Data Enrichment Points:**
- `/Reporting/Revenue/ServiceYearRemaining` for unpaid revenue visibility
- `/Reporting/CashIn` for actual cash collected
- `/Program/Revenue` for detailed program financial status

---

### 4.4 Creating Composite KPIs

**Example: Sales-to-Cash Conversion Ratio**

```
Numerator: CashIn amount (from /Reporting/CashIn for period)
Denominator: NewSaleCancels salesDollar (from /Reporting/Financial/NewSaleCancels for same period)
Result: Shows % of sales actually collected
```

**Example: Program Profitability**

```
1. Get all programs from /Program
2. For each program, call /Program/Revenue
3. Get production metrics from /Reporting/Production/ByProgram filtered by program
4. Calculate: Profitability = (netRevenue / totalHours) for each program
```

---

### 4.5 Technician Ranking by Multiple Dimensions

**Objective:** Create "Top Performers" leaderboard

**Strategy:**
```
For each technician:
  - Get sales: /Reporting/Sales/ByEmployee filtered by employeeId
  - Get production: /Reporting/Production/BySalesPerson filtered by employeeId
  - Calculate rank score = (salesCount × 0.3) + (productionValue × 0.4) + (efficiency × 0.3)
  - Create composited ranking
```

---

## PART 5: TECHNICAL SPECIFICATIONS

### 5.1 Date Range Filtering

The API provides flexible date range options across reporting endpoints:

**Enum Values: DateRanges**
```
- Today                    // Current calendar day
- Yesterday               // Previous calendar day
- WeekToDate             // Current week (Mon-Today)
- MonthToDate            // Current month (1st-Today)
- YearToDate             // Current year (Jan 1 - Today)
- LastYearToDateLastYear // Same period last year
- LastYear               // All of previous calendar year
- Custom                 // Specified by minValue/maxValue
```

**Custom Date Format:** ISO 8601 format (YYYY-MM-DD)

**Multiple Date Range Filters:**
- Some endpoints support separate date ranges for different metrics
  - Example: SoldDateRange vs CancelDateRange in NewSaleCancels
  - Example: DoneDateRange vs PaidDateRange in Production endpoints

---

### 5.2 Pagination & Data Volume

**Important Finding:** The API does NOT explicitly document pagination limits in the endpoint specifications.

**Observations from endpoint definitions:**
- Most reporting endpoints return aggregate totals (single response object)
- When returning arrays, no explicit Records/Offset/Limit parameters documented
- Customer/Service search endpoints support Records and Offset parameters
- **Recommendation:** Start with date range filtering to limit result sets

**Potential Issues:**
- If cancel statistics for entire year returns 500+ reasons, response may be large
- Employee lists could be large in multi-company scenarios
- Consider chunking date ranges if response times exceed acceptable thresholds

---

### 5.3 Authentication

**Method:** API Key in query parameter

**Format:**
```
GET: ?apiKey=YOUR_API_KEY
POST: Query parameter: apiKey=YOUR_API_KEY (even though body is used)
```

**Required For:** All endpoints (marked as required: true on apiKey parameter)

---

### 5.4 Error Handling

**Error Response Schema: APIError**
```json
{
  "code": "InvalidInput",
  "message": "The provided date range is invalid"
}
```

**Common Error Codes:**
- UnauthorizedAccess - Invalid/missing API key
- InvalidOperation - Operation cannot be performed
- InvalidInput - Query parameters or request body validation failed

**HTTP Status Codes:**
- 200: Success
- 400: Bad Request (validation error)
- 401: Unauthorized (auth failure)
- 500: Server error

---

### 5.5 Request Methods

**GET Requests:**
- Use when filtering with simple parameters
- Query string format for all parameters
- Good for caching (if needed)
- Limitations on query string length for many parameters

**POST Requests:**
- Use for complex filtering scenarios
- Request body in JSON format
- No URL length limitations
- Preferred when multiple parameters needed

**Recommendation:** Use POST for dashboard queries to:
1. Avoid URL length limits
2. Support complex filter combinations
3. Easier to debug with JSON body
4. Better IDE support for JSON schemas

---

## PART 6: RESPONSE DATA TYPES & CALCULATIONS

### 6.1 Financial Fields

All monetary amounts are `number (double)` precision:
- grossAmount / grossSales / grossPrice
- netAmount / netSales / netRevenue
- discountAmount
- prepayDiscountAmount

**Important:** Net = Gross - Discount (pre-calculated by API)

### 6.2 Operational Metrics

- totalServiceCount: integer (int32) - Total number of services
- totalServiceSize: number (double) - Total area/units
- totalHours: number (double) - Total labor hours
- productionValue: number (double) - Revenue per hour metric

### 6.3 Calculated Metrics to Create in Dashboard

**Efficiency Ratio:**
```
Production Value per Hour = productionValue 
(Already calculated by API, no need to recalculate)
```

**Discount Percentage:**
```
discountPercentage = (discountAmount / grossAmount) × 100
```

**Customer/Program Count Metrics:**
```
Average Revenue per Customer = netAmount / customerCount
Average Revenue per Service = netAmount / totalServiceCount
```

**Margin Analysis:**
```
Margin Percentage = ((netAmount / grossAmount) × 100)
Net per Hour = netAmount / totalHours
```

---

## PART 7: LIMITATIONS & GOTCHAS

### 7.1 Known Issues

1. **Endpoint Documentation Discrepancy**
   - `/Reporting/CancelStatisticsByReason` summary says "service call scheduled counts" but returns cancel reason stats
   - Use the response schema, not the summary

2. **No Direct Employee-Cancellation Link**
   - Cancel statistics endpoint doesn't include which employee the cancelled service was assigned to
   - Must use `/Service/Search` to find cancelled services, then cross-reference with schedules
   - Workaround: Filter both sales and cancels by date range, manually correlate by technician

3. **Production Metrics Vary by Endpoint**
   - `/Reporting/Production/ByProgram` returns single aggregate `ProductionResult`
   - `/Reporting/Production/BySalesPerson` returns array of results but WITHOUT production hours/size
   - Cannot directly compare production value per hour across employees (need to combine data)

4. **Date Range Ambiguity**
   - "MonthToDate" is calendar month, not rolling 30 days
   - "WeekToDate" is calendar week (assumed Monday-Today)
   - Using "YearToDate" for January vs December gives very different result sets

5. **Filter Parameter Formats**
   - Most comma-separated parameters don't specify exact format (spaces around commas?)
   - Test with both "1,2,3" and "1, 2, 3" formats to confirm

### 7.2 Data Quality Considerations

1. **Incomplete Services**
   - Cancel statistics endpoint distinguishes complete vs incomplete services
   - Revenue from incomplete services may not be finalized
   - Always clarify which is being reported in UI

2. **Prepaid Discounts**
   - Tracked separately from regular discounts
   - Important for profit margin calculations
   - Don't assume discountAmount = total discounts (add prepayDiscountAmount)

3. **Billing Type Impact**
   - Different response based on billing type (Invoice vs ACH vs Credit Card vs Installment)
   - Consider filtering by billing type if comparisons needed
   - Installment billing spreads revenue across multiple periods

4. **Multi-Company Data**
   - Some endpoints return results for multiple companies in single array
   - Need to group/aggregate at client level if company breakdown needed
   - `/Reporting/Sales/ByEmployee` includes companyID for proper grouping

### 7.3 Performance Considerations

1. **Date Range Impact**
   - YearToDate queries likely faster than custom year-long ranges
   - Avoid unnecessary custom date filters
   - Consider caching daily/weekly aggregates

2. **Filter Explosion**
   - Combining many filters (companies + employees + programs + source codes) may slow response
   - Start broad, then narrow in UI based on user selections
   - Consider separate queries for different filter dimensions

3. **Real-time vs Batch**
   - APIs appear to be transactional, not real-time
   - Data may have slight delay (hours not minutes)
   - Suitable for dashboard updates every 5-15 minutes, not second-by-second updates

---

## PART 8: IMPLEMENTATION RECOMMENDATIONS

### 8.1 Dashboard Architecture

**Tier 1: Core KPI Endpoints (Call on every dashboard view)**
```
1. /Reporting/Financial/NewSaleCancels (Sales & Cancellations Dashboard)
2. /Reporting/Sales/ByEmployee/Summary (Technician Performance Dashboard)
3. /Reporting/Production/BySalesPerson (Production Dashboard)
```

**Tier 2: Breakdown Endpoints (Call on drill-down or detail request)**
```
1. /Reporting/CancelStatisticsByReason (For cancel details)
2. /Reporting/Production/ByProgram (For production program comparison)
3. /Reporting/Sales/ByEmployee (For company-level employee data)
```

**Tier 3: Supporting Data (Call once per session, cache locally)**
```
1. /Employee (For employee lookup table)
2. /CancelReason (For cancel reason lookup)
3. /Program (For program lookup)
```

### 8.2 Recommended API Call Pattern

**On Dashboard Load:**
```javascript
// Parallel calls
const [sales, production, employees] = await Promise.all([
  GET /Reporting/Financial/NewSaleCancels?DateRange=MonthToDate,
  GET /Reporting/Production/BySalesPerson?DateRange=MonthToDate,
  GET /Employee
]);

// Render summaries with this data
renderSalesCard(sales);
renderProductionCard(production);
```

**On Employee Click (Drill-down):**
```javascript
// Sequential calls (optional)
const cancelStats = await GET /Reporting/CancelStatisticsByReason?EmployeeIDs=RM082421;
const salesDetail = await GET /Reporting/Sales/ByEmployee?EmployeeIds=RM082421;
// Combine and render detail view
```

### 8.3 Caching Strategy

**Cache Configuration:**
```
Tier 1 (KPI endpoints):     Cache 5-10 minutes
Tier 2 (Details):           Cache 15-30 minutes
Tier 3 (Lookup tables):     Cache until refresh, invalidate on change
```

**Invalidation Triggers:**
- User manual refresh
- Timer-based (hourly re-fetch)
- On successful create/update/delete operations
- At end of business day

### 8.4 Filter Defaults

**Sales & Cancellations:**
- Default DateRange: MonthToDate
- Default Company: User's assigned company (if multi-company)
- Default Program: All

**Production:**
- Default DateRange: MonthToDate
- Default DoneBy: All (no filter)
- Default Prepaid: Both (include both)

**Employee Performance:**
- Default DateRange: MonthToDate
- Default Employee: All
- Default Metric: Gross Sales

### 8.5 Error Handling

**Implement Retry Logic:**
```
1. Detect 400/401/500 errors
2. Log error details
3. Display user-friendly message
4. Provide manual refresh option
5. Show cached data if available
6. Fallback to empty state if no cache
```

**Specific Handling:**
```
- 400 Bad Request: Validate parameters, show user what's wrong
- 401 Unauthorized: Check API key, redirect to settings
- 500 Server Error: Retry after 5-10 seconds, max 3 times
```

---

## PART 9: SAMPLE QUERIES FOR COMMON SCENARIOS

### 9.1 "What's our sales performance this month?"

**Request:**
```
GET /Reporting/Financial/NewSaleCancels
?DateRange=MonthToDate
&SoldDateRange=MonthToDate
&CancelDateRange=MonthToDate
&apiKey=YOUR_KEY
```

**Response:**
```json
{
  "salesCount": 150,
  "salesDollar": 75000,
  "cancelCount": 8,
  "cancelDollar": 3200
}
```

**Interpretation:**
- 150 new sales this month for $75,000
- 8 cancellations totaling $3,200
- Cancellation rate: 5.1% of sales

---

### 9.2 "Who's our top performer this week?"

**Request:**
```
POST /Reporting/Sales/ByEmployee/Summary
{
  "dateRange": "WeekToDate",
  "companyIDs": ["1"]
}
Body: apiKey=YOUR_KEY
```

**Response:**
```json
[
  {
    "employeeID": "RM082421",
    "firstName": "Robert",
    "lastInitial": "M",
    "grossSales": 18500,
    "netSales": 17800
  },
  {
    "employeeID": "JD092521",
    "firstName": "Jane",
    "lastInitial": "D",
    "grossSales": 12500,
    "netSales": 12000
  }
]
```

**Interpretation:**
- Robert leads with $18,500 gross sales
- Jane has $12,500 gross sales
- Robert ahead by $6,000 (48% more)

---

### 9.3 "Why are we losing customers?"

**Request:**
```
GET /Reporting/CancelStatisticsByReason
?DateRange=MonthToDate
&apiKey=YOUR_KEY
```

**Response:**
```json
[
  {
    "cancelCode": 2,
    "reason": "Competitor",
    "customerCount": 12,
    "grossAmount": 6200,
    "netAmount": 5900
  },
  {
    "cancelCode": 1,
    "reason": "Customer Request",
    "customerCount": 8,
    "grossAmount": 3400,
    "netAmount": 3200
  },
  {
    "cancelCode": 5,
    "reason": "Price",
    "customerCount": 5,
    "grossAmount": 2100,
    "netAmount": 2000
  }
]
```

**Interpretation:**
- 12 lost to competitors ($6,200 revenue at risk)
- 8 customer-initiated cancellations
- 5 price-sensitive cancellations
- Top issue: Competition (40% of cancellations)
- **Action:** Competitive analysis needed

---

### 9.4 "What's our production capacity usage?"

**Request:**
```
GET /Reporting/Production/ByProgram
?DoneDateRange=WeekToDate
&apiKey=YOUR_KEY
```

**Response:**
```json
{
  "totalServiceCount": 127,
  "totalServiceSize": 6840,
  "grossAmount": 38500,
  "netAmount": 36800,
  "discountAmount": 1700,
  "totalHours": 142,
  "productionValue": 271.13
}
```

**Interpretation:**
- 127 services completed this week
- 142 labor hours used
- Average 1.12 hours per service
- Production value: $271 per hour
- **Capacity:** If capacity is 200 hours/week, we're at 71% utilization

---

### 9.5 "Which programs are most profitable?"

**Request 1:**
```
GET /Reporting/Production/ByProgram
?DoneDateRange=MonthToDate
&ProgramDefinitionIDs=100
&apiKey=YOUR_KEY
```

**Request 2:** (repeat for each program)
```
GET /Reporting/Production/ByProgram
?DoneDateRange=MonthToDate
&ProgramDefinitionIDs=101
&apiKey=YOUR_KEY
```

**Sample Response for Program 100:**
```json
{
  "totalServiceCount": 287,
  "grossAmount": 28950,
  "netAmount": 27550,
  "totalHours": 68,
  "productionValue": 405.15
}
```

**Sample Response for Program 101:**
```json
{
  "totalServiceCount": 195,
  "grossAmount": 19500,
  "netAmount": 18200,
  "totalHours": 78,
  "productionValue": 233.33
}
```

**Interpretation:**
- Program 100: $405/hour profitability (BEST)
- Program 101: $233/hour profitability
- Program 100 is 73% more profitable per hour
- **Recommendation:** Prioritize Program 100, consider repricing Program 101

---

## PART 10: NEXT STEPS FOR IMPLEMENTATION

### 10.1 Pre-Development Checklist

Before building the dashboard, confirm with RealGreen:
- [ ] API key obtained and tested
- [ ] Rate limiting documentation (not in API doc)
- [ ] Data refresh frequency/lag time
- [ ] Pagination behavior when results > 1000 rows
- [ ] Multi-company/multi-branch access permissions
- [ ] Whether cancelled service technician data is available via Service search
- [ ] SLA for API response times

### 10.2 Development Phases

**Phase 1: Basic Dashboards (Weeks 1-2)**
- Implement Tier 1 endpoints (3 core KPI dashboards)
- Basic filtering by date range
- Simple card-based UI layout

**Phase 2: Drill-downs & Details (Weeks 3-4)**
- Implement Tier 2 endpoints
- Employee drill-down views
- Cancel reason breakdown

**Phase 3: Advanced Analytics (Weeks 5-6)**
- Implement Tier 3 endpoints
- Combined metrics and rankings
- Historical trend lines
- Efficiency vs competition

**Phase 4: Performance & Polish (Weeks 7+)**
- Caching implementation
- API response optimization
- UI/UX refinements
- Testing and documentation

### 10.3 Testing Scenarios

**Must Test:**
1. Date range transitions (month-end, year-end)
2. Empty result sets (no data for date range)
3. Large result sets (500+ employees/reasons)
4. Invalid API key
5. Multi-company filtering accuracy
6. Cancelled vs active service distinction

---

## APPENDIX A: All Available Reporting Endpoints

Complete list of all reporting endpoints in the API:

```
/Reporting/BalanceAnalysis
/Reporting/BalanceAnalysis/Extended
/Reporting/BalanceAnalysis/Extended/Summary
/Reporting/BalanceAnalysis/Summary
/Reporting/BillingTypeSummary
/Reporting/CAW/RegistrationSummary
/Reporting/CancelStatisticsByReason                    ← CRITICAL
/Reporting/CashIn
/Reporting/Customer/Created
/Reporting/Customer/Updated
/Reporting/Discounts/Summary
/Reporting/EmailPenetration
/Reporting/Financial/CreditHold/Summary
/Reporting/Financial/CustomerValue
/Reporting/Financial/NewSaleCancels                    ← CRITICAL
/Reporting/LeadSource/Summary
/Reporting/NPS
/Reporting/Prepay/Summary
/Reporting/Production/ByProgram                        ← CRITICAL
/Reporting/Production/BySalesPerson                    ← CRITICAL
/Reporting/Production/ByService                        ← CRITICAL
/Reporting/Program/Created
/Reporting/Program/Updated
/Reporting/Revenue/ServiceYearRemaining
/Reporting/Sales/ByEmployee                            ← CRITICAL
/Reporting/Sales/ByEmployee/Summary                    ← CRITICAL
/Reporting/Scheduling/SkippedServices/Summary
/Reporting/SeasonSummary/Round
/Reporting/SeasonSummary/Round/Summary
/Reporting/ServiceCallResponse/Summary
/Reporting/WeeklyProductivityReport
```

---

## APPENDIX B: Quick Reference - Endpoint Comparison

| Endpoint | Response Type | Primary Use | Breakdowns |
|----------|---------------|------------|-----------|
| NewSaleCancels | Single object | Overview metrics | None - aggregated only |
| CancelStatisticsByReason | Array | Why customers cancel | By cancel reason code |
| Sales/ByEmployee | Array | Individual sales performance | By employee + company |
| Sales/ByEmployee/Summary | Array | Team sales performance | By employee only |
| Production/ByProgram | Single object | Overall production | None - aggregate only |
| Production/BySalesPerson | Array | Technician productivity | By employee |
| Production/ByService | Single object | Service type performance | None - aggregate only |

---

## APPENDIX C: Date Range Selection Examples

**Query for different common scenarios:**

```
// Current month performance
DateRange: MonthToDate

// Month-over-month comparison
DateRange: Custom
MinValue: 2025-10-01
MaxValue: 2025-10-31

// Year-to-date vs prior year
DateRange: YearToDate (current)
AND
DateRange: LastYearToDateLastYear (prior same period)

// Recent week
DateRange: WeekToDate

// Last complete month
DateRange: Custom
MinValue: 2025-09-01
MaxValue: 2025-09-30

// Fiscal year (if matches calendar)
DateRange: Custom
MinValue: 2025-01-01
MaxValue: 2025-12-31
```

---

## APPENDIX D: Filter Parameter Examples

**Comma-separated filter syntax (GET requests):**

```
CompanyIDs=1,2,3
EmployeeIds=RM082421,JD092521,SM031920
ProgramDefinitionIDs=100,101,105,108
SourceCodes=WEB,PHONE,DOOR-KNOCKING
CancelReasonIDs=1,2,5
```

**Array format (POST requests):**

```json
{
  "companyIDs": ["1", "2", "3"],
  "employeeIds": ["RM082421", "JD092521"],
  "programDefinitionIDs": ["100", "101", "105"],
  "sourceCodes": ["WEB", "PHONE"],
  "cancelReasonIDs": ["1", "2", "5"]
}
```

---

**Document Version:** 1.0  
**Last Updated:** 2025-11-09  
**Status:** Ready for Development

