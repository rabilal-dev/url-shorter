# URLShorter - Complete Setup Guide

This guide covers setting up both the server and client for the URLShorter application.

## 📋 Prerequisites

- **Node.js** v16 or higher
- **npm** or **yarn**
- **MongoDB** (for server)
- **Redis** (optional, for job queue)

## 🛠️ Project Structure

```
urlshorter/
├── client/                 # React + TypeScript frontend
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
└── server/                 # Node.js + Express backend
    ├── src/
    ├── main.js
    └── package.json
```

## 🚀 Quick Start

### Option 1: Sequential Setup (Recommended for beginners)

#### Step 1: Setup Backend Server

```bash
cd server
npm install
```

Configure environment variables (`server/.env`):
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/urlshorter
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-here
NODE_ENV=development
```

Start the server:
```bash
npm start
```

You should see: `Server is running on port 3000`

#### Step 2: Setup Frontend Client

In a new terminal:

```bash
cd client
npm install
```

Verify the API base URL in `src/utils/api.ts` (should be `http://localhost:3000/api`)

Start the development server:
```bash
npm run dev
```

The client will be available at `http://localhost:5173`

### Option 2: Parallel Setup (Faster)

If you have two terminals open:

**Terminal 1 (Server):**
```bash
cd server
npm install
npm start
```

**Terminal 2 (Client):**
```bash
cd client
npm install
npm run dev
```

## 📱 UI Components Overview

### Landing Page (`/`)
- Hero section with call-to-action buttons
- Feature highlights
- Navigation to login/signup

### Authentication Pages
- **Login** (`/login`) - Email/password login
- **Signup** (`/signup`) - User registration

### User Dashboard (`/dashboard`)
- Create new short links
- Manage existing links
- View click statistics
- Copy short URLs
- Delete links

### Admin Dashboard (`/admin`)
- Platform-wide statistics
- Manage all links (with user info)
- View top performing links
- Filter and search capabilities

## 🔐 Authentication Flow

1. User navigates to app
2. If no token → redirected to home page
3. User clicks "Sign Up" or "Login"
4. After successful auth → token stored in localStorage
5. User role determines dashboard access:
   - `user` role → `/dashboard`
   - `admin` role → `/admin`
6. Logout clears token and session

## 📡 API Communication

The client uses Axios to communicate with the server. All requests automatically include:
- Authorization header with JWT token
- Content-Type: application/json

### Example API Call Flow:
```
Client Form Submit
    ↓
axios.post('/api/link/create', data)
    ↓
Request interceptor adds JWT token
    ↓
Server receives and validates
    ↓
Response or error returned
    ↓
UI updates accordingly
```

## 🎨 UI Styling

- **Color Scheme**: Purple gradient (`#667eea` to `#764ba2`)
- **Component Library**: Lucide React icons
- **CSS**: CSS3 with flexbox and grid
- **Responsive**: Mobile-first design

### Key CSS Files:
- `App.css` - Global styles and buttons
- `pages/Home.css` - Landing page
- `pages/Auth.css` - Login/signup
- `pages/Dashboard.css` - User dashboard
- `pages/AdminDashboard.css` - Admin dashboard

## 🧪 Testing the Application

### Test Account Creation:
1. Go to `http://localhost:5173`
2. Click "Sign Up"
3. Fill in: Name, Email, Password
4. Click "Sign Up"
5. Redirected to login page
6. Login with your credentials

### Test Link Creation:
1. Logged in on dashboard
2. Enter a long URL: `https://www.example.com/very/long/path/to/page`
3. Optionally enter custom alias: `my-link`
4. Click "Create Link"
5. Link appears in the table with click count

### Test Admin Access:
- Admin users are automatically redirected to `/admin`
- View platform statistics and all user links

## 🔧 Configuration

### Server Configuration (`server/src/config/config.js`)
- Database connection settings
- Redis connection settings
- JWT configuration

### Client Configuration (`client/src/utils/api.ts`)
- API base URL
- Request/response interceptors

## 🚨 Common Issues & Solutions

### CORS Error
**Problem**: Request blocked by CORS
**Solution**: 
- Ensure server has CORS enabled
- Check API base URL is correct
- Verify server is running on port 3000

### Login Not Working
**Problem**: Invalid credentials error
**Solution**:
- Ensure user account was created first
- Check email/password entered during signup
- Verify server is running and connected to database

### Links Not Showing
**Problem**: Dashboard shows no links
**Solution**:
- Try creating a new link
- Check if logged in as correct user
- Verify server API is returning data

### Styling Issues
**Problem**: CSS not loading correctly
**Solution**:
- Clear browser cache (Ctrl+Shift+Del)
- Hard refresh page (Ctrl+Shift+R)
- Check browser console for CSS errors

## 📊 Database Schema

### Links Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,           // User who created the link
  originalUrl: String,        // Full URL
  shortUrl: String,          // Shortened code
  customAlias: String,       // Optional custom short code
  clicks: Number,            // Total click count
  createdAt: Date,
  updatedAt: Date
}
```

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  password: String,          // Hashed
  role: String,              // 'user' or 'admin'
  createdAt: Date
}
```

### Clicks Collection
```javascript
{
  _id: ObjectId,
  linkId: ObjectId,
  referer: String,           // Where click came from
  userAgent: String,         // Browser info
  ipAddress: String,
  clickedAt: Date
}
```

## 🎯 Development Workflow

### Adding New Feature to Dashboard:

1. Create component/page in `client/src/pages/`
2. Add route to `client/src/App.tsx`
3. Create corresponding CSS file
4. Import and style appropriately
5. Test locally with dev server

### Adding New API Endpoint:

1. Add backend route in `server/src/routes/`
2. Create controller in `server/src/controller/`
3. Add API call in `client/src/utils/api.ts`
4. Use in component
5. Test end-to-end

## 📦 Deployment

### Build Client:
```bash
cd client
npm run build
```
Creates optimized build in `client/dist/`

### Build Server:
```bash
cd server
npm run build  # if applicable
```

### Environment Variables for Production:
- `NODE_ENV=production`
- `MONGODB_URI=<production-db-url>`
- `JWT_SECRET=<strong-secret>`
- Update API base URL to production domain

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Express Documentation](https://expressjs.com)
- [MongoDB Documentation](https://docs.mongodb.com)
- [Vite Documentation](https://vitejs.dev)

## ✅ Verification Checklist

- [ ] Node.js installed
- [ ] MongoDB running (or connection configured)
- [ ] Server dependencies installed
- [ ] Server running on port 3000
- [ ] Client dependencies installed
- [ ] Client running on port 5173
- [ ] Can access landing page at localhost:5173
- [ ] Can sign up and create account
- [ ] Can login to dashboard
- [ ] Can create short links
- [ ] Admin can access admin dashboard

## 🆘 Need Help?

1. Check browser console for errors (F12)
2. Check server terminal for errors
3. Verify database connection
4. Ensure all ports are available (3000, 5173)
5. Clear browser cache and localStorage if needed

## 🎉 You're All Set!

Your URLShorter application is now ready to use. Start creating short links and tracking your analytics!

---

**Happy coding! 🚀**
