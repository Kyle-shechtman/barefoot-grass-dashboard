# Barefoot Grass Dashboard

A modern, real-time business intelligence dashboard for Barefoot Grass Lawn Care Company. Built with Next.js, TypeScript, and Tremor for beautiful data visualization.

![Next.js](https://img.shields.io/badge/Next.js-16.0-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-38B2AC?style=flat-square&logo=tailwind-css)

## 🚀 Features

### 📊 Sales vs Cancels Analytics
- **Multi-timeframe Analysis**: View data by Today, This Week, This Month, or Year-to-Date
- **Revenue Comparison**: Visual comparison of sales vs cancellations
- **Real-time Metrics**: Live KPI cards showing:
  - New sales count and revenue
  - Cancellations count and lost revenue
  - Net revenue and win rate

### 🎯 Cancel Reason Attribution
- **Custom Date Range Selection**: Analyze any date period with an intuitive date picker
- **Quick Presets**: One-click access to This Month, Last 30 Days, Last 90 Days
- **Dual View Modes**:
  - **By Reason**: See which cancel reasons are most common and which technicians are associated
  - **By Technician**: View each technician's cancellation record by reason
- **Technician Attribution**: Automatically attributes cancellations to the last technician who serviced the account
- **Visual Insights**:
  - Interactive bar charts for each category
  - Color-coded warning system for high-risk technicians
  - Expandable sections with detailed breakdowns
- **Summary Statistics**:
  - Total cancellations in period
  - Number of unique cancel reasons
  - Most common cancellation reason
  - Total technicians involved

### 🎨 Modern UI/UX
- **Clean Design**: Minimalist interface with focus on data clarity
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Interactive Charts**: Powered by Tremor with smooth animations
- **Loading States**: Professional skeleton loaders and spinners
- **Tab Navigation**: Intuitive tabs for switching between views

## 🛠 Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS 4.1](https://tailwindcss.com/)
- **Charts**: [Tremor](https://tremor.so/) - Modern React data visualization
- **Date Handling**: [date-fns](https://date-fns.org/)
- **API Integration**: RealGreen Systems API

## 📋 Prerequisites

- Node.js 18.x or higher
- npm or yarn package manager
- RealGreen API credentials

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Kyle-shechtman/barefoot-grass-dashboard.git
cd barefoot-grass-dashboard
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
REALGREEN_API_KEY=your_api_key_here
REALGREEN_BASE_URL=https://saapi.realgreen.com
```

### 4. Run Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production

```bash
npm run build
npm start
# or
yarn build
yarn start
```

## 📁 Project Structure

```
barefoot-grass-dashboard/
├── app/
│   ├── api/
│   │   └── dashboard/
│   │       ├── cancel-attribution/    # Cancel attribution API endpoint
│   │       ├── cancel-reasons/        # Cancel reasons API endpoint
│   │       ├── sales-cancels/         # Sales vs cancels API endpoint
│   │       └── sales-cancels-chart/   # Chart data API endpoint
│   ├── components/
│   │   ├── common/                    # Reusable components
│   │   ├── CancelReasonSection.tsx    # Main cancel attribution component
│   │   └── SalesCancelsSection.tsx    # Sales vs cancels component
│   ├── layout.tsx                     # Root layout
│   └── page.tsx                       # Dashboard home page
├── lib/
│   ├── cache.ts                       # In-memory caching system
│   ├── realgreenClient.ts             # RealGreen API client
│   ├── types.ts                       # TypeScript type definitions
│   └── utils.ts                       # Utility functions
├── public/                            # Static assets
└── docs/                              # API documentation
```

## 🔧 Key Components

### Cancel Reason Attribution
Analyzes customer cancellations and attributes them to the last technician who serviced the account before cancellation.

**Data Flow**:
1. Fetches canceled programs for selected date range
2. For each cancellation, finds the last completed service
3. Extracts technician name from service record
4. Groups data by cancel reason and technician
5. Provides dual views: by-reason and by-technician

**Features**:
- Custom date range selection with Tremor DateRangePicker
- Real-time data fetching when date range changes
- Expandable sections with inline bar charts
- Warning indicators for technicians with high service quality cancellations

### Sales vs Cancels
Compares new sales against cancellations across different timeframes.

**Features**:
- Multi-timeframe tabs (Today, Week, Month, YTD)
- Side-by-side revenue comparison
- Net revenue calculations
- Visual bar charts with custom tooltips

## 🎯 API Integration

The dashboard integrates with RealGreen Systems API for real-time data:

- **Programs API**: Fetches canceled customer programs
- **Services API**: Retrieves service history for technician attribution
- **Cancel Reasons API**: Maps cancel codes to human-readable descriptions
- **Employees API**: Provides technician name lookups

### Caching Strategy
- In-memory caching with TTL (Time To Live)
- Date-range specific cache keys
- Automatic cache invalidation
- Reduces API calls and improves performance

## 🚦 Performance

- **Build Time**: ~2-3 seconds
- **First Load**: Optimized with static pre-rendering
- **API Responses**: Cached for fast subsequent loads
- **Chart Rendering**: Hardware-accelerated animations

## 🔐 Security

- Environment variables for API credentials
- Server-side API calls (credentials never exposed to client)
- Type-safe API client with error handling
- Input validation for date ranges

## 📝 Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Code Style

- TypeScript for type safety
- ESLint for code quality
- Prettier for formatting (recommended)
- Component-based architecture

## 🐛 Troubleshooting

### API Connection Issues
- Verify `.env.local` has correct credentials
- Check RealGreen API is accessible
- Review console logs for detailed error messages

### Build Errors
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check Node.js version: `node -v` (should be 18+)

### Date Range Issues
- Ensure dates are valid JavaScript Date objects
- Check timezone handling (API uses UTC)
- Verify date format in API requests

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is proprietary software for Barefoot Grass Lawn Care Company.

## 👤 Author

**Kyle Shechtman**
- GitHub: [@Kyle-shechtman](https://github.com/Kyle-shechtman)

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing framework
- [Tremor](https://tremor.so/) for beautiful chart components
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- [RealGreen Systems](https://www.realgreen.com/) for API access

---

**Built with ❤️ for Barefoot Grass Lawn Care Company**
