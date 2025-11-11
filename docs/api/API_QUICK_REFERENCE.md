# RealGreen API - Quick Reference Guide

## Critical Endpoints Summary

### Dashboard 1: Sales & Cancellations
| Endpoint | Method | Purpose | Response |
|----------|--------|---------|----------|
| `/Reporting/Financial/NewSaleCancels` | GET/POST | Monthly sales and cancellations | Single object: {salesCount, salesDollar, cancelCount, cancelDollar} |
| `/Reporting/CancelStatisticsByReason` | GET/POST | Cancellations broken down by reason | Array of {cancelCode, reason, customerCount, grossAmount, netAmount, ...} |
| `/CancelReason` | GET | Lookup all cancel reasons | Array of {id, reason, available} |

### Dashboard 2: Production/Revenue
| Endpoint | Method | Purpose | Response |
|----------|--------|---------|----------|
| `/Reporting/Production/ByProgram` | GET/POST | Total production metrics | Single object: {totalServiceCount, grossAmount, netAmount, totalHours, productionValue} |
| `/Reporting/Production/ByService` | GET/POST | Production by service type | Single object (same as ByProgram) |
| `/Reporting/Production/BySalesPerson` | GET/POST | Production by technician | Array of {employeeID, employeeName, sales, grossAmount, netAmount} |
| `/Program/Revenue` | POST | Program revenue details | Array of {programID, grossPrice, discountAmount, netRevenue} |

### Dashboard 3: Technician Performance
| Endpoint | Method | Purpose | Response |
|----------|--------|---------|----------|
| `/Reporting/Sales/ByEmployee` | GET/POST | Sales by employee + company | Array of {employeeID, firstName, lastInitial, grossSales, netSales, companyID} |
| `/Reporting/Sales/ByEmployee/Summary` | GET/POST | Sales by employee (aggregated) | Array of {employeeID, firstName, lastInitial, grossSales, netSales} |
| `/Employee` | GET | All employees lookup | Array of {id, firstName, lastName, email, position, active, department} |

---

## Date Range Options

```
Today
Yesterday
WeekToDate
MonthToDate (DEFAULT)
YearToDate
LastYearToDateLastYear
LastYear
Custom (requires minValue and maxValue in ISO format: YYYY-MM-DD)
```

---

## Common Query Parameters

### Financial/Cancel Endpoints
```
CompanyIDs=1,2,3
ProgramDefinitionIDs=100,101
SourceCodes=WEB,PHONE
CancelReasonIDs=1,2
DateRange=MonthToDate
CustomDateRangeMinValue=2025-01-01
CustomDateRangeMaxValue=2025-12-31
apiKey=YOUR_KEY (REQUIRED)
```

### Production Endpoints
```
DoneDateRange=MonthToDate (REQUIRED for ByProgram/ByService)
DoneBy=RM082421,JD092521  (employee IDs)
Codes=LAWN,SHRUB  (service codes)
Route=R001,R002
Prepaid=true/false
```

### Sales Endpoints
```
DateRange=MonthToDate (REQUIRED)
EmployeeIds=RM082421
CompanyIDs=1,2
ProgramDefinitionIDs=100
SourceCodes=WEB
Prepaid=true/false
IncludeSkippedServices=true/false
FullOrPartial=Both
```

---

## Response Field Meanings

### Financial Fields
- `grossAmount` / `grossSales` - Revenue before discounts
- `netAmount` / `netSales` - Revenue after discounts
- `discountAmount` - Regular discounts applied
- `prepayDiscountAmount` - Prepay-specific discounts
- **Total Discounts = discountAmount + prepayDiscountAmount**

### Operational Fields
- `totalServiceCount` - Number of services
- `totalServiceSize` - Total area/units completed
- `totalHours` - Labor hours
- `productionValue` - Revenue per hour (already calculated)
- `customerCount` - Number of customers affected
- `programSpecialCount` - Number of programs/services

### Completeness Fields (Cancel Stats)
- `completeGrossAmount` - Revenue from completed services
- `completeNetAmount` - Net revenue from completed services
- `incompleteGrossAmount` - Revenue from incomplete services
- `incompleteNetAmount` - Net revenue from incomplete services

---

## Key Calculations for Dashboard

### Efficiency Metrics
```
Discount Percentage = (discountAmount / grossAmount) × 100
Revenue per Hour = productionValue (API calculates this)
Revenue per Customer = netAmount / customerCount
Revenue per Service = netAmount / totalServiceCount
```

### Performance Metrics
```
Cancellation Rate = cancelCount / (cancelCount + salesCount)
Margin Percentage = (netAmount / grossAmount) × 100
Prepay Discount % = (prepayDiscountAmount / grossAmount) × 100
```

### Profitability Analysis
```
Profit per Hour = netAmount / totalHours
Program Efficiency = netAmount / totalServiceCount
Employee Productivity Score = (salesCount × 0.3) + (netAmount × 0.4) + (efficiency × 0.3)
```

---

## Data Combination Examples

### "Which technician had the highest cancellation rate?"
1. Get cancel stats: `/Reporting/CancelStatisticsByReason?DateRange=MonthToDate`
2. Get sales by tech: `/Reporting/Production/BySalesPerson?DateRange=MonthToDate`
3. Calculate: cancellation_rate = total_cancels / (total_cancels + total_sales)
4. **Caveat:** Cancel stats don't include technician info directly - may need `/Service/Search`

### "What's our revenue pipeline?"
1. Get new sales: `/Reporting/Financial/NewSaleCancels?SoldDateRange=MonthToDate`
2. Get production: `/Reporting/Production/ByProgram?DoneDateRange=MonthToDate`
3. Compare dates to find lag between sale and completion
4. Check `/Reporting/Revenue/ServiceYearRemaining` for unpaid amounts

### "Rank technicians by efficiency"
1. Call `/Reporting/Production/BySalesPerson?DateRange=MonthToDate`
2. Call `/Reporting/Sales/ByEmployee/Summary?DateRange=MonthToDate`
3. Combine to get both sales count AND production value
4. Calculate rank = (sales × weight1) + (efficiency × weight2)

---

## Authentication

```
All endpoints require: apiKey query parameter
GET: /endpoint?param=value&apiKey=YOUR_KEY
POST: /endpoint?apiKey=YOUR_KEY with JSON body
```

---

## Error Handling

| Status | Code | Meaning |
|--------|------|---------|
| 200 | - | Success |
| 400 | InvalidInput | Bad parameters or validation failed |
| 401 | UnauthorizedAccess | Invalid/missing API key |
| 500 | - | Server error (retry after 5-10 seconds) |

---

## Implementation Checklist

### Before Building Dashboard:
- [ ] Test API key with simple query
- [ ] Confirm date range behavior (MonthToDate vs calendar month)
- [ ] Test comma-separated parameter format (spaces?)
- [ ] Verify pagination limits (not documented)
- [ ] Test multi-company filtering accuracy
- [ ] Confirm cancel stats are retrieved for current user's access

### Performance Considerations:
- [ ] Cache Tier 1 KPIs for 5-10 minutes
- [ ] Cache Tier 2 breakdowns for 15-30 minutes
- [ ] Cache lookup tables (employees, reasons) until manual refresh
- [ ] Consider chunking large date ranges if response slow
- [ ] Pre-calculate common metrics on backend if possible

### Data Quality:
- [ ] Distinguish complete vs incomplete service revenue
- [ ] Account for total discounts (regular + prepay)
- [ ] Handle multi-company data aggregation properly
- [ ] Clarify which billing types are included
- [ ] Understand installment revenue timing

---

## File Locations

- **Full Analysis:** `/API_ANALYSIS_REPORT.md` (1,290 lines)
- **Quick Reference:** `/API_QUICK_REFERENCE.md` (this file)
- **API Documentation:** `/docs/api-doc.json` (1.2MB)

---

## Recommended First Query

Test your API setup with this simple query:

```bash
curl -X GET "https://api.realgreen.com/Reporting/Sales/ByEmployee/Summary?DateRange=MonthToDate&apiKey=YOUR_KEY"
```

Expected response format:
```json
[
  {
    "employeeID": "XX000000",
    "firstName": "John",
    "lastInitial": "D",
    "grossSales": 45000.00,
    "netSales": 43000.00
  }
]
```

If you get this, API integration is ready to proceed with dashboard development.

---

**Last Updated:** 2025-11-09  
**API Documentation Version:** Based on api-doc.json analysis  
**Total Endpoints Analyzed:** 304 (9 critical for dashboard)
