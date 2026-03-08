# Microservice Architecture Reference

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Angular Frontend                         │
│               (Localhost:4200)                              │
└────────────┬─────────────────────────────────────┬──────────┘
             │                                     │
             │ HTTP Requests                       │
             ↓                                     ↓
    ┌────────────────────┐         ┌──────────────────────┐
    │  User Service      │         │  Media Service       │
    │  (8001)            │         │  (8005)              │
    │                    │         │                      │
    │ POST /register     │         │ POST /profile        │
    │ POST /login        │         │ POST /cover          │
    │ GET /profile/${id} │         │ GET /profile/${id}   │
    │ PUT /profile/${id} │         │ GET /cover/${id}     │
    └─────────┬──────────┘         └──────────┬───────────┘
              │                               │
              ↓                               ↓
    ┌──────────────────┐           ┌─────────────────┐
    │   MySQL DB       │           │ File Storage    │
    │ (User Table)     │           │ (./uploads/)    │
    └──────────────────┘           └─────────────────┘
```

---

## Service Details

### 1. User Microservice (Port 8001)

**Base URL**: `http://localhost:8001/api/v1/auth`

#### Endpoints

| Method | Path | Purpose | Request Body | Response |
|--------|------|---------|--------------|----------|
| POST | `/register-new` | Register new user | `{ firstName, userName, emailId, password }` | `{ userId, message }` |
| POST | `/login` | Authenticate user | `{ emailId, password }` | `{ userId, firstName, userName, emailId }` |
| GET | `/profile/{userId}` | Get user profile | - | User object with all fields |
| PUT | `/profile/{userId}` | Update user profile | `{ firstName, lastName, bio, location, website, dob }` | Updated user object |
| POST | `/logout` | Logout user | - | `{ message }` |

#### Database Schema
```sql
CREATE TABLE users (
  userId INT PRIMARY KEY AUTO_INCREMENT,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100),
  userName VARCHAR(100) UNIQUE NOT NULL,
  emailId VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  bio VARCHAR(500),
  location VARCHAR(100),
  website VARCHAR(255),
  dob DATE,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

---

### 2. Media Microservice (Port 8005)

**Base URL**: `http://localhost:8005`

#### Endpoints

| Method | Path | Purpose | Request | Response |
|--------|------|---------|---------|----------|
| POST | `/profile` | Upload profile photo | FormData: `{ userId, file }` | `{ fileUrl, mediaType, fileType }` |
| POST | `/cover` | Upload cover photo | FormData: `{ userId, file }` | `{ fileUrl, mediaType, fileType }` |
| GET | `/profile/{userId}` | Get profile photo URL | - | File or URL redirect |
| GET | `/cover/{userId}` | Get cover photo URL | - | File or URL redirect |

#### File Storage
- **Location**: `./uploads/` directory in media service
- **Structure**: Expected to be `uploads/profile/{userId}/...` and `uploads/cover/{userId}/...`
- **Naming**: Files typically saved with original or generated names

#### Expected Response Format
```json
{
  "fileUrl": "http://localhost:8005/uploads/profile/123/avatar.jpg",
  "mediaType": "PROFILE_PICTURE",
  "fileType": "image/jpeg"
}
```

---

### 3. API Gateway (Port 8700) ⚠️ NOT IN USE

**Status**: Misconfigured - path rewriting broken

**Original Intention**: Route requests from frontend
```
Frontend → Gateway → Microservices
```

**Current Status**: 
- Gateway running but routing not working correctly
- Frontend bypasses it with direct microservice calls
- Would be fixed by correcting `application.yaml` route configuration

**Problem**: 
- Request to `/user_ms/register-new` was rewritten to `/register-new`
- Should be rewritten to `/api/v1/auth/register-new`

---

## Frontend Implementation

### LocalStorage Keys
```javascript
// Set during login
localStorage.setItem('userId', response.userId);
localStorage.setItem('userEmail', response.emailId);
localStorage.setItem('userName', response.userName);
```

### UserService Methods
```typescript
// All endpoints call microservices directly
registerUser(data) → POST localhost:8001/api/v1/auth/register-new
loginUser(credentials) → POST localhost:8001/api/v1/auth/login
getUserById(id) → GET localhost:8001/api/v1/auth/profile/{id}
updateUserProfile(userId, data) → PUT localhost:8001/api/v1/auth/profile/{userId}
uploadProfilePhoto(userId, file) → POST localhost:8005/profile
uploadCoverPhoto(userId, file) → POST localhost:8005/cover
getProfilePhoto(userId) → GET localhost:8005/profile/{userId}
getCoverPhoto(userId) → GET localhost:8005/cover/{userId}
```

---

## Complete Request/Response Examples

### Example 1: User Registration

**Request**:
```http
POST http://localhost:8001/api/v1/auth/register-new
Content-Type: application/json

{
  "firstName": "John",
  "userName": "john_doe",
  "emailId": "john@example.com",
  "password": "secure123"
}
```

**Response** (200 OK):
```json
{
  "userId": 1,
  "firstName": "John",
  "userName": "john_doe",
  "emailId": "john@example.com",
  "message": "User registered successfully"
}
```

---

### Example 2: User Login

**Request**:
```http
POST http://localhost:8001/api/v1/auth/login
Content-Type: application/json

{
  "emailId": "john@example.com",
  "password": "secure123"
}
```

**Response** (200 OK):
```json
{
  "userId": 1,
  "firstName": "John",
  "userName": "john_doe",
  "emailId": "john@example.com"
}
```

---

### Example 3: Update Profile

**Request**:
```http
PUT http://localhost:8001/api/v1/auth/profile/1
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "bio": "Software Developer",
  "location": "New York",
  "website": "johndev.com",
  "dob": "1990-01-15"
}
```

**Response** (200 OK):
```json
{
  "userId": 1,
  "firstName": "John",
  "lastName": "Doe",
  "userName": "john_doe",
  "emailId": "john@example.com",
  "bio": "Software Developer",
  "location": "New York",
  "website": "johndev.com",
  "dob": "1990-01-15"
}
```

---

### Example 4: Upload Profile Photo

**Request**:
```http
POST http://localhost:8005/profile
Content-Type: multipart/form-data

[FormData]
userId: 1
file: [image.jpg bytes]
```

**Response** (200 OK):
```json
{
  "fileUrl": "http://localhost:8005/uploads/profile/1/image.jpg",
  "mediaType": "PROFILE_PICTURE",
  "fileType": "image/jpeg"
}
```

---

### Example 5: Get Profile Photo

**Request**:
```http
GET http://localhost:8005/profile/1
```

**Response** (200 OK):
```json
{
  "fileUrl": "http://localhost:8005/uploads/profile/1/image.jpg",
  "mediaType": "PROFILE_PICTURE",
  "fileType": "image/jpeg"
}
```

---

## Error Responses

### 404 - Not Found
**Cause**: User doesn't exist with given ID

```json
{
  "error": "User not found",
  "status": 404
}
```

### 400 - Bad Request
**Cause**: Invalid input data or missing required fields

```json
{
  "error": "Invalid email format",
  "status": 400
}
```

### 401 - Unauthorized
**Cause**: Invalid credentials (wrong password, etc.)

```json
{
  "error": "Incorrect password",
  "status": 401
}
```

### 500 - Internal Server Error
**Cause**: Server-side error, database issue, etc.

```json
{
  "error": "Database connection failed",
  "status": 500
}
```

---

## Data Flow Diagram

### Registration Flow
```
1. Frontend Form Input
   ↓
2. UserService.registerUser(data)
   ↓
3. POST http://localhost:8001/api/v1/auth/register-new
   ↓
4. User Microservice: Validate and save to DB
   ↓
5. Return userId + user data
   ↓
6. Frontend: Store userId in localStorage
   ↓
7. Redirect to profile setup
```

### Login Flow
```
1. Frontend Form Input (email, password)
   ↓
2. UserService.loginUser({ emailId, password })
   ↓
3. POST http://localhost:8001/api/v1/auth/login
   ↓
4. User Microservice: Authenticate user
   ↓
5. Return userId + user data
   ↓
6. Frontend: Store userId/email/userName in localStorage
   ↓
7. Redirect to tweet feed (/app)
```

### Profile Update Flow
```
1. User clicks Edit Profile
   ↓
2. Frontend loads current profile data
   ↓
3. User modifies fields and clicks Save
   ↓
4. UserService.updateUserProfile(userId, data)
   ↓
5. PUT http://localhost:8001/api/v1/auth/profile/{userId}
   ↓
6. User Microservice: Update user record in DB
   ↓
7. Return updated user object
   ↓
8. Frontend: Update local currentUser object
   ↓
9. Photo upload (if photos selected):
   - POST http://localhost:8005/profile (profile photo)
   - POST http://localhost:8005/cover (cover photo)
   ↓
10. Media Service: Store files, return URLs
   ↓
11. Frontend: Store URLs and display in profile
   ↓
12. Close edit modal and show success message
```

---

## Testing Microservices Directly

### Using cURL

**Test Registration**:
```bash
curl -X POST http://localhost:8001/api/v1/auth/register-new \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Test","userName":"testuser","emailId":"test@example.com","password":"test123"}'
```

**Test Login**:
```bash
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"emailId":"test@example.com","password":"test123"}'
```

**Test Get Profile**:
```bash
curl -X GET http://localhost:8001/api/v1/auth/profile/1
```

**Test Update Profile**:
```bash
curl -X PUT http://localhost:8001/api/v1/auth/profile/1 \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Updated","lastName":"Name","bio":"New bio"}'
```

---

## Performance Notes

- **User Microservice**: Fast lookup/updates (indexed by userId and emailId)
- **Media Service**: Handles file I/O, may be slower with large files
- **Recommended**: Cache profile data in localStorage to avoid repeated calls
- **Consideration**: Background photo fetching to avoid blocking UI

---

## Security Recommendations

1. Implement JWT tokens for session management
2. Add password hashing (bcrypt or similar)
3. Validate file types on server side
4. Implement rate limiting on auth endpoints
5. Use HTTPS in production
6. Validate/sanitize all user inputs
7. Implement CORS properly
8. Add request timeout handlers

---

## Troubleshooting

### "User not found" with valid userId
- Check localStorage has correct userId
- Verify user exists in User Microservice database
- Check if database connection is working

### Profile photos not uploading
- Verify Media Service is running on port 8005
- Check file size and format
- Check Media Service file system permissions
- Verify userId is being passed in FormData

### Data not persisting after update
- Verify PUT request is being sent to correct endpoint
- Check User Microservice database for updates
- Verify no SQL errors in backend logs
- Check network tab for actual request/response

### "Cannot connect to service"
- Verify microservice is running (`netstat -an | findstr :8001`)
- Check firewall settings
- Verify correct localhost:port in frontend code
- Check if service crashed or is starting up
