# 🏗️ URLShorter Architecture & Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         URLSHORTER APP                          │
└─────────────────────────────────────────────────────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    │            │            │
              ┌─────▼────┐ ┌────▼─────┐ ┌──▼──────┐
              │  Client   │ │ Backend  │ │Database │
              │ (React)   │ │(Express) │ │(MongoDB)│
              └───────────┘ └──────────┘ └─────────┘
                    │            │            │
                    │         (API)           │
                    └────────────┼────────────┘
                                 │
                          localhost:3000
                     Axios + JWT Authentication
```

---

## User Authentication Flow

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       │ No account? Sign up
       ▼
┌──────────────────────┐
│  /signup             │
│ Register new account │
└──────┬───────────────┘
       │
       │ Account created
       │ Redirects to login
       ▼
┌──────────────────────┐
│  /login              │
│ Enter email/password │
└──────┬───────────────┘
       │
       │ Valid credentials
       │ JWT token received
       ▼
┌──────────────────────┐
│ localStorage.token   │
│ localStorage.role    │
└──────┬───────────────┘
       │
       ├─────────────────────────┬─────────────────────────┐
       │                         │                         │
       ▼ role = "user"          ▼ role = "admin"         ▼ else
┌─────────────────┐    ┌──────────────────┐      ┌─────────────┐
│ /dashboard      │    │ /admin           │      │ /login      │
│ User Dashboard  │    │ Admin Dashboard  │      │ Retry login │
└─────────────────┘    └──────────────────┘      └─────────────┘
```

---

## Dashboard User Flow

```
┌──────────────────────────┐
│ User Dashboard (/dash)   │
└────────┬─────────────────┘
         │
         ├────────────────────────────┬──────────────────────┐
         │                            │                      │
         ▼                            ▼                      ▼
    ┌────────────┐          ┌──────────────────┐      ┌─────────┐
    │Create Link │          │  Links Table     │      │ Logout  │
    └────┬───────┘          │                  │      └────┬────┘
         │                  │ ┌──────────────┐ │           │
         │                  │ │ Short URL    │ │           │
         ▼                  │ │ Original URL │ │           ▼
    ┌────────────┐          │ │ Clicks       │ │      ┌─────────┐
    │Enter URL   │          │ │ Created Date │ │      │ Clear   │
    │Optional:   │          │ └──────────────┘ │      │ Session │
    │Alias       │          │ Actions:        │ │      └─────────┘
    └────┬───────┘          │ ├─ Copy URL     │ │
         │                  │ ├─ Analytics    │ │
         ▼                  │ └─ Delete       │ │
    ┌────────────┐          └──────────────────┘
    │ POST /link │
    │ /create    │
    └────┬───────┘
         │
    ┌────▼──────────┐
    │Link created!  │
    │Refresh table  │
    └───────────────┘
```

---

## Admin Dashboard Flow

```
┌─────────────────────────────┐
│ Admin Dashboard (/admin)    │
└────────┬────────────────────┘
         │
         ├──────────────┬──────────────┬──────────────┐
         │              │              │              │
         ▼              ▼              ▼              ▼
    ┌────────┐     ┌────────┐    ┌──────────┐  ┌────────┐
    │ Stats  │     │ Links  │    │  Filter  │  │Logout  │
    │        │     │ Table  │    │          │  │        │
    └────┬───┘     └───┬────┘    └──────────┘  └────┬───┘
         │             │
         ▼             ▼
    ┌────────┐     ┌───────────────────┐
    │Total   │     │View all links     │
    │Links   │     │from all users     │
    │Clicks  │     │├─ Short URL       │
    │Users   │     │├─ User Info       │
    └────────┘     │├─ Click Count     │
                   │├─ Created Date    │
         ▼         │├─ Actions:        │
    ┌────────┐     ││ ├─ View          │
    │ Top 5  │     ││ └─ Delete        │
    │ Links  │     └───────────────────┘
    │ Cards  │
    └────────┘
```

---

## Data Flow: Creating a Short Link

```
User Input
    │
    ├─ URL: https://example.com/long/path
    └─ Alias: my-link (optional)
    │
    ▼
Form Validation (client)
    │
    ├─ URL format check
    ├─ Alias format check
    └─ Required fields
    │
    ▼
POST /api/link/create
    │
    ├─ Headers: { Authorization: "Bearer token" }
    ├─ Body: { originalUrl, customAlias }
    └─ Content-Type: application/json
    │
    ▼
Server Processing
    │
    ├─ Verify JWT token
    ├─ Validate URL
    ├─ Generate short code
    ├─ Save to database
    └─ Return link object
    │
    ▼
Response Received
    │
    {
      _id: "507f1f77bcf86cd799439011",
      shortUrl: "abc123",
      customAlias: "my-link",
      originalUrl: "https://example.com/...",
      clicks: 0,
      createdAt: "2026-05-03T..."
    }
    │
    ▼
Update UI
    │
    ├─ Clear form
    ├─ Show success message
    ├─ Refresh links table
    └─ New link visible in list
```

---

## API Request/Response Flow

```
┌─────────────────────────────────────────────────────┐
│              Client (React)                         │
│  ┌────────────────────────────────────────────────┐ │
│  │  Component                                     │ │
│  │  ├─ Form submission                           │ │
│  │  └─ onClick handler                           │ │
│  └──────────┬─────────────────────────────────────┘ │
│             │                                       │
│  ┌──────────▼─────────────────────────────────────┐ │
│  │  API Util (axios)                             │ │
│  │  ├─ Add Bearer token                          │ │
│  │  ├─ Set content-type                          │ │
│  │  └─ Make HTTP request                         │ │
│  └──────────┬─────────────────────────────────────┘ │
└─────────────┼─────────────────────────────────────────┘
              │
              │ HTTP Request
              │ POST /api/link/create
              │ Authorization: Bearer JWT_TOKEN
              ▼
┌─────────────────────────────────────────────────────┐
│              Server (Node.js/Express)              │
│  ┌────────────────────────────────────────────────┐ │
│  │  Route Handler                                │ │
│  │  ├─ Check JWT token (middleware)              │ │
│  │  ├─ Validate request body                     │ │
│  │  └─ Extract userId from token                 │ │
│  └──────────┬─────────────────────────────────────┘ │
│             │                                       │
│  ┌──────────▼─────────────────────────────────────┐ │
│  │  Controller                                   │ │
│  │  ├─ Process business logic                    │ │
│  │  ├─ Call service/model                        │ │
│  │  └─ Prepare response                          │ │
│  └──────────┬─────────────────────────────────────┘ │
│             │                                       │
│  ┌──────────▼─────────────────────────────────────┐ │
│  │  Database (MongoDB)                           │ │
│  │  ├─ Save document                             │ │
│  │  └─ Return saved data                         │ │
│  └──────────┬─────────────────────────────────────┘ │
│             │                                       │
└─────────────┼─────────────────────────────────────────┘
              │
              │ HTTP Response
              │ 200 OK
              │ { link: {...} }
              ▼
┌─────────────────────────────────────────────────────┐
│              Client (React)                         │
│  ┌────────────────────────────────────────────────┐ │
│  │  Axios Response Interceptor                   │ │
│  │  ├─ Check status code                         │ │
│  │  ├─ Parse JSON                                │ │
│  │  └─ Return data                               │ │
│  └──────────┬─────────────────────────────────────┘ │
│             │                                       │
│  ┌──────────▼─────────────────────────────────────┐ │
│  │  Component State Update                       │ │
│  │  ├─ Add link to state                         │ │
│  │  ├─ Clear form                                │ │
│  │  └─ Show success message                      │ │
│  └──────────┬─────────────────────────────────────┘ │
│             │                                       │
│  ┌──────────▼─────────────────────────────────────┐ │
│  │  Re-render                                    │ │
│  │  ├─ Updated links table                       │ │
│  │  ├─ Success notification                      │ │
│  │  └─ User sees new link                        │ │
│  └────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

---

## State Management

```
┌────────────────────────────────────────┐
│  Global App State (App.tsx)            │
│  ├─ isAuthenticated: boolean           │
│  └─ isAdmin: boolean                   │
└────────────────────────────────────────┘
         │
         ├─────────────────────┬─────────────────────┐
         │                     │                     │
         ▼                     ▼                     ▼
   ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
   │   Home       │  │  Dashboard   │  │    Admin     │
   │              │  │              │  │ Dashboard    │
   │              │  │ Local State: │  │              │
   │              │  │ ├─ links[]   │  │ Local State: │
   │              │  │ ├─ loading   │  │ ├─ links[]   │
   │              │  │ ├─ error     │  │ ├─ stats{}   │
   │              │  │ └─ success   │  │ ├─ filter    │
   │              │  │              │  │ └─ loading   │
   └──────────────┘  └──────────────┘  └──────────────┘

┌────────────────────────────────────────┐
│  localStorage                          │
│  ├─ token: JWT string                  │
│  ├─ userId: string                     │
│  └─ role: "user" | "admin"             │
└────────────────────────────────────────┘
```

---

## Component Lifecycle: Dashboard

```
Component Mount
    │
    ├─ useEffect(() => { fetchLinks() })
    │
    ▼
API Call (getLinks)
    │
    ├─ GET /api/link/links
    │
    ▼
Response Received
    │
    ├─ setLinks(data)
    │
    ▼
Re-render with Links
    │
    ├─ Display links table
    │
    ▼
User Interaction
    │
    ├─ Create link → POST → Refresh
    ├─ Delete link → DELETE → Refresh
    └─ Copy URL → navigator.clipboard.writeText()
    │
    ▼
Component Unmount
    │
    └─ Cleanup (if needed)
```

---

## Error Handling Flow

```
User Action
    │
    ▼
Try Block
    │
    ├─ API Call
    │
    ▼
Success?
    │
    ├── Yes ──▶ Update State ──▶ Show Success
    │
    └── No ──▶ Catch Block
            │
            ▼
    Error Object
            │
            ├─ setError(error.message)
            │
            ▼
    Render Error Message
            │
            ├─ Red background
            ├─ User-friendly message
            │
            ▼
    Finally Block
            │
            ├─ setLoading(false)
            │
            ▼
    UI Updated
```

---

## Deployment Architecture

```
Development
    │
    ├─ Frontend: http://localhost:5173
    ├─ Backend: http://localhost:3000
    └─ Database: localhost:27017
    │
    ▼
Production
    │
    ├─ Frontend (CDN / Vercel / Netlify)
    │   └─ npm run build → dist/
    │
    ├─ Backend (Heroku / AWS / DigitalOcean)
    │   └─ PORT=3000 npm start
    │
    └─ Database (MongoDB Atlas / AWS)
        └─ cloud.mongodb.com
```

---

## Security Flow

```
User Input
    │
    ▼
Client-side Validation
    │
    ├─ Check format
    ├─ Check required fields
    │
    ▼
Server-side Validation
    │
    ├─ Re-validate all inputs
    ├─ Verify JWT token
    ├─ Check user permissions
    │
    ▼
Database Operation
    │
    ├─ Execute with sanitized data
    ├─ Return filtered response
    │
    ▼
Response to Client
    │
    └─ Only necessary data
```

---

**This architecture ensures:**
- ✅ Clear separation of concerns
- ✅ Secure authentication flow
- ✅ Proper error handling
- ✅ Efficient state management
- ✅ Scalable structure
