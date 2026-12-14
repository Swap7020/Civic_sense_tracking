# Civic Sense Tracking and Reporting - Frontend

React-based frontend for the AI-Powered Civic Sense Tracking and Reporting System.

## Features

### Citizen Features ✅
- Homepage with features showcase
- User registration and login
- Dashboard with statistics
- Report issues with photos and location (OpenStreetMap)
- Track complaints
- View "My Complaints"
- Real-time notifications

### Admin Features ✅
- Admin dashboard with analytics
- View all complaints
- Verify/reject complaints
- Assign complaints to workers and departments
- User management
- Reports and analytics
- AI category insights

### Worker Features ✅
- Worker dashboard
- View assigned complaints
- Accept work assignments
- Update complaint status
- Upload resolution photos
- View complaint location on map
- Submit resolution remarks

## Technology Stack

- **React** 18.2.0 - UI library
- **React Router** 6.21.0 - Routing
- **Axios** - HTTP client
- **React Leaflet** - OpenStreetMap integration
- **React Toastify** - Notifications
- **Recharts** - Charts and analytics
- **Date-fns** - Date formatting

## Installation

### Prerequisites
- Node.js 16+ and npm
- Backend API running on http://localhost:8000

### Setup Steps

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment** (optional)
   Create `.env` file:
   ```
   REACT_APP_API_URL=http://localhost:8000
   ```

4. **Start development server**
   ```bash
   npm start
   ```

   The app will open at http://localhost:3000

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js
│   │   └── Navbar.css
│   ├── context/
│   │   └── AuthContext.js
│   ├── pages/
│   │   ├── Home.js & Home.css
│   │   ├── Login.js
│   │   ├── Register.js
│   │   ├── Auth.css
│   │   ├── citizen/
│   │   │   ├── CitizenDashboard.js
│   │   │   ├── ReportIssue.js
│   │   │   └── MyComplaints.js
│   │   ├── admin/
│   │   │   ├── AdminDashboard.js
│   │   │   ├── AllComplaints.js
│   │   │   ├── ManageUsers.js
│   │   │   └── Analytics.js
│   │   └── worker/
│   │       ├── WorkerDashboard.js
│   │       ├── AssignedComplaints.js
│   │       └── ComplaintDetail.js
│   ├── services/
│   │   └── api.js
│   ├── App.js
│   ├── index.js
│   └── index.css
├── package.json
└── README.md
```

## Available Scripts

### `npm start`
Runs the app in development mode at http://localhost:3000

### `npm run build`
Builds the app for production to the `build` folder

### `npm test`
Launches the test runner

## API Integration

The frontend connects to the FastAPI backend through Axios interceptors:

- **Base URL**: `http://localhost:8000`
- **Authentication**: JWT tokens stored in localStorage
- **Auto-refresh**: Tokens automatically added to requests
- **Error Handling**: 401 responses trigger logout

## Features Breakdown

### 1. Homepage
- Hero section with CTA
- Features showcase
- Issue categories
- How it works section
- Footer

### 2. Authentication
- Login with username/password
- Registration for all roles
- Role-based redirects
- Protected routes

### 3. Citizen Portal
- **Dashboard**
  - Complaint statistics
  - Recent complaints
  - Quick actions

- **Report Issue**
  - Form with title, description, address
  - Photo uploads (multiple)
  - Interactive map (click to mark location)
  - AI auto-categorization

- **My Complaints**
  - List all submitted complaints
  - Filter by status
  - View details
  - Track progress

### 4. Admin Portal
- **Dashboard**
  - System-wide statistics
  - Category distribution charts
  - Recent complaints
  - Quick actions

- **All Complaints**
  - View all system complaints
  - Filter by status/category
  - Verify or reject
  - Assign to workers

- **User Management**
  - View all users (citizens/workers)
  - Activate/deactivate accounts
  - View user details

- **Analytics**
  - Detailed reports
  - Resolution time metrics
  - Category-wise breakdown
  - Export capabilities

### 5. Worker Portal
- **Dashboard**
  - Assigned complaints count
  - Pending acceptances
  - In-progress work
  - Completed tasks

- **Assigned Complaints**
  - List of assigned work
  - Accept assignments
  - View details

- **Complaint Detail**
  - Full complaint information
  - Photos and location map
  - Update status
  - Upload resolution photos
  - Submit resolution remarks

### 6. Notifications
- Real-time notification badge
- Notification list
- Mark as read
- Delete notifications

## Responsive Design

The application is fully responsive:
- **Desktop**: Full feature set with sidebar layouts
- **Tablet**: Adjusted layouts, collapsible menus
- **Mobile**: Stacked layouts, hamburger menu

## Styling

Custom CSS with:
- Modern color palette
- Smooth animations
- Card-based layouts
- Gradient backgrounds
- Hover effects
- Loading states

## Demo Credentials

Use these credentials to test different roles:

**Admin**
- Username: `admin`
- Password: `admin123`

**Citizen**
- Username: `citizen1`
- Password: `citizen123`

**Worker**
- Username: `worker1`
- Password: `worker123`

## Development Tips

1. **Hot Reload**: Changes auto-refresh in development
2. **API Proxy**: Configured in package.json to avoid CORS
3. **Error Handling**: Toast notifications for all API errors
4. **State Management**: React Context for auth state
5. **Maps**: OpenStreetMap (free, no API key needed)

## Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Static Hosting
The `build` folder can be deployed to:
- Netlify
- Vercel
- AWS S3 + CloudFront
- GitHub Pages
- Firebase Hosting

### Environment Variables
Set `REACT_APP_API_URL` to your production API URL

## Troubleshooting

### Map not displaying
- Check internet connection (loads tiles from OpenStreetMap)
- Verify Leaflet CSS is imported

### API connection failed
- Ensure backend is running on port 8000
- Check CORS settings in backend
- Verify API_URL in .env

### Authentication issues
- Clear localStorage
- Check token expiration
- Verify backend SECRET_KEY matches

## Future Enhancements

- [ ] Real-time WebSocket notifications
- [ ] Progressive Web App (PWA) support
- [ ] Offline mode
- [ ] Advanced search and filters
- [ ] Export reports to PDF
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Voice input for complaints

## Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

MIT License

## Support

For issues or questions:
- Email: support@complaints.com
- Documentation: See backend README.md
