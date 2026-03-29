# 🏠 Real Estate Buyer Portal

A full-stack real estate buyer portal with JWT authentication, property listings, and favorites management.

##  Tech Stack

**Frontend:**
- React 19 + Vite

**Backend:**
- Express.js (Node.js)
- PostgreSQL (database)
- Prisma ORM (database client)
- JWT (authentication with token rotation)
- bcryptjs (password hashing)

##  Features

- **User Authentication**
  - Email/password registration and login
  - Secure password hashing with bcryptjs
  - JWT-based authentication (Access Token + Refresh Token)
  - Automatic token refresh on 401 responses
  - Token rotation on refresh (old tokens revoked)

- **Property Management**
  - Browse all available properties
  - View property details (title, address, price, bedrooms, bathrooms, description, image)
  - Filter and search properties

- **Favorites**
  - Add/remove properties to favorites
  - View all favorited properties
  - User-scoped (each user only sees their own favorites)

- **Dashboard**
  - View user profile (name, email, role)
  - Role-based access (buyer, agent, admin)
  - Responsive UI with loading states


##  Getting Started

### Prerequisites
- Node.js 16+ and npm
- PostgreSQL 17+ 

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend-express
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Setup environment variables:**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your database URL and JWT secrets.

4. **Setup PostgreSQL (using Docker):**
   ```bash
   docker-compose up -d
   ```
   This starts PostgreSQL on `localhost:5432` and PgAdmin on `localhost:5050`

5. **Run migrations:**
   ```bash
   npm run prisma:migrate
   ```

6. **Seed test data (6 sample properties):**
   ```bash
   npm run prisma:seed
   ```

7. **Start the backend:**
   ```bash
   npm run dev
   ```
   Backend runs on `http://localhost:4000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Setup environment variables:**
   ```bash
   cp .env.example .env
   ```
   Ensure `VITE_API_BASE_URL=http://localhost:4000/api`

4. **Start the frontend:**
   ```bash
   npm run dev
   ```
   Frontend runs on `http://localhost:5173`

## 📡 API Endpoints


## 🔐 Authentication Flow

### 1. User Registration

**Request:**
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Registration successful",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "buyer"
  }
}
```

### 2. User Login

**Request:**
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": { ... },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

### 3. Token Refresh (On 401)

**Request:**
```bash
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

**Response:**
```json
{
  "message": "Token refreshed",
  "user": { ... },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..." (new rotated token)
}
```

**Note:** Frontend automatically handles 401 responses and refreshes tokens.

### 4. Token Details

- **Access Token:** Valid for 15 minutes, includes user info (id, email, name, role)
- **Refresh Token:** Valid for 7 days, stored in database (hashed)
- **Token Rotation:** New refresh token issued on each refresh, old ones revoked

## 📊 Database Schema

### Users Table
```prisma
model User {
  id            String @id @default(uuid())
  email         String @unique
  passwordHash  String
  name          String
  role          Role @default(buyer)         // buyer, agent, admin
  createdAt     DateTime @default(now())
  refreshTokens RefreshToken[]               // One-to-many
  favourites    Favourite[]                  // One-to-many
}
```

### Properties Table
```prisma
model Property {
  id          String @id @default(uuid())
  title       String
  address     String
  price       Int
  bedrooms    Int
  bathrooms   Int
  imageUrl    String
  description String
  favourites  Favourite[]                    // One-to-many
}
```

### Favorites Table
```prisma
model Favourite {
  id         String @id @default(uuid())
  userId     String
  propertyId String
  createdAt  DateTime @default(now())
  user       User @relation(fields: [userId], references: [id], onDelete: Cascade)
  property   Property @relation(fields: [propertyId], references: [id], onDelete: Cascade)
  
  @@unique([userId, propertyId])              // One favorite per user per property
}
```

### Refresh Tokens Table
```prisma
model RefreshToken {
  id        String @id @default(uuid())
  userId    String
  tokenHash String                          // SHA-256 hash of token
  createdAt DateTime @default(now())
  user      User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

## 🛠️ Available Commands

### Backend
```bash
npm run dev                    # Start dev server with nodemon
npm start                      # Start production server
npm run prisma:generate        # Generate Prisma client
npm run prisma:migrate         # Create new migration
npm run prisma:seed           # Seed test data
npm run prisma:studio         # Open Prisma Studio (GUI)
```

### Frontend
```bash
npm run dev                    # Start dev server
npm run build                  # Build for production
npm run lint                   # Run ESLint
npm run preview               # Preview production build
```

## 🔧 Environment Variables

### Backend (.env)
```
PORT=4000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/techkraft_db
CORS_ORIGIN=http://localhost:5173
ACCESS_TOKEN_SECRET=your-secret-key
REFRESH_TOKEN_SECRET=your-refresh-secret-key
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:4000/api
```

## 📝 Example User Flows

### Flow 1: Browse Properties As Guest → Register → Add Favorite

1. User visits `/login` page
2. Clicks "Sign up" link
3. Fills registration form (name, email, password)
4. Gets redirected to `/dashboard`
5. Sees all properties in "Properties" tab
6. Clicks heart icon to add a property to favorites
7. Views favorites in "Favorites" tab

### Flow 2: Login → Refresh Token Automatically

1. User logs in with credentials
2. Access token stored (15 min expiry)
3. Refresh token stored (7 days expiry)
4. User navigates dashboard
5. Access token expired after 15 min
6. User makes request → 401 response received
7. Axios interceptor automatically refreshes token
8. New access token + new refresh token (rotated) received
9. Original request retried with new token
10. User never notices the refresh happened

### Flow 3: Logout

1. User clicks "Logout" button
2. Refresh token sent to backend → revoked from database
3. Both tokens cleared from localStorage
4. User redirected to `/login`
     "refreshToken": "..."
   }
   ```
   Returns: `{ "user": {...}, "accessToken": "...", "refreshToken": "..." }`

4. **Logout:**
   ```
   POST /auth/logout
   {
     "refreshToken": "..."
   }
   ```

### 2. Browse Properties

1. **Get all properties:**
   ```
   GET /properties
   ```

2. **Add/remove favorites from the dashboard UI**

## Security Notes

- Passwords are hashed using bcrypt (10 salt rounds)
- Access Token expires after 15 minutes
- Refresh Token expires after 7 days
- Protected routes require valid JWT access token
- Users can only access their own favourites
- Refresh tokens are stored in the database and invalidated on logout
- Automatic token refresh on 401 responses (frontend handles this)

## Token Flow

```
1. User logs in → receives accessToken (15min) + refreshToken (7days)
2. API requests use accessToken
3. On 401 → frontend automatically calls /auth/refresh
4. On refresh success → new tokens stored, request retried
5. On refresh failure → user redirected to login
6. On logout → refresh token invalidated
```