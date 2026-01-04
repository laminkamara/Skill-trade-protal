# Skill Trade Portal - Backend API

Backend API server for the Skill Trade Portal application.

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Database

1. Create a `.env` file in the `backend` directory (copy from `.env.example`)
2. Update the database credentials:

```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=skill_trade_portal
PORT=5000
```

### 3. Create Database

Create the MySQL database:

```sql
CREATE DATABASE skill_trade_portal;
```

### 4. Run Database Schema and Seed

```bash
# Run schema and seed data
npm run seed
```

This will:
- Create all database tables
- Insert test data including:
  - Service categories
  - Test users (customer, worker, admin)
  - Sample requests and jobs
  - Conversations and messages
  - Worker documents

### 5. Configure Twilio SMS (Optional)

To enable SMS notifications:

1. Sign up for a Twilio account at https://www.twilio.com/try-twilio
2. Get your Account SID, Auth Token, and Phone Number from the Twilio Console
3. Add to your `.env` file:

```env
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

See `TWILIO_SETUP.md` for detailed setup instructions.

**Note:** SMS notifications are non-blocking. If Twilio is not configured, the app will continue to work normally without SMS.

### 6. Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/forgot-password` - Password reset request

### Users
- `GET /api/users/:userId` - Get user profile
- `PUT /api/users/:userId` - Update user profile
- `POST /api/users/:userId/change-password` - Change password

### Requests
- `GET /api/requests/customer/:customerId` - Get customer requests
- `POST /api/requests` - Create new request
- `PUT /api/requests/:requestId/cancel` - Cancel request
- `POST /api/requests/:requestId/rating` - Submit rating

### Jobs
- `GET /api/jobs/worker/:workerId` - Get worker jobs
- `PUT /api/jobs/:jobId/complete` - Complete job

### Conversations
- `GET /api/conversations/user/:userId` - Get user conversations
- `POST /api/conversations/get-or-create` - Get or create conversation

### Messages
- `GET /api/messages/conversation/:conversationId` - Get messages
- `POST /api/messages` - Send message
- `PUT /api/messages/conversation/:conversationId/read` - Mark as read

### Categories
- `GET /api/categories` - Get service categories

### Admin
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:userId/verify` - Verify worker
- `PUT /api/admin/users/:userId/block` - Block/unblock user
- `GET /api/admin/requests` - Get all requests
- `POST /api/admin/requests/:requestId/assign` - Assign worker
- `GET /api/admin/workers` - Get available workers
- `GET /api/admin/stats` - Get admin statistics

### Documents
- `GET /api/documents/worker/:workerId` - Get worker documents
- `POST /api/documents/worker/:workerId` - Upload document

## Test Credentials

After seeding, you can use these test accounts:

**Customer:**
- Email: `jane.doe@example.com`
- Password: `customer123`

**Worker:**
- Email: `alex.t@example.com`
- Password: `worker123`

**Admin:**
- Email: `admin@skilltradeportal.com`
- Password: `admin123`

## Database Schema

The database includes the following tables:
- `users` - User accounts (customers, workers, admins)
- `service_categories` - Service categories
- `requests` - Service requests from customers
- `jobs` - Worker assigned jobs
- `worker_skills` - Worker skills (many-to-many)
- `conversations` - Chat conversations
- `messages` - Chat messages
- `worker_documents` - Worker verification documents
- `reviews` - Service reviews/ratings
- `notifications` - User notifications
- `admin_stats` - Admin dashboard statistics

## SMS Notifications

The system sends SMS notifications via Twilio for:
- Worker assigned to request (notifies worker and customer)
- New request created (notifies admin)
- Worker verification status changed (notifies worker)
- Job completed (notifies customer)

See `TWILIO_SETUP.md` for setup instructions.

## Development

The backend uses:
- **Express.js** - Web framework
- **PostgreSQL** - Database (via Supabase)
- **bcryptjs** - Password hashing
- **dotenv** - Environment variables
- **Twilio** - SMS notifications

## Production Notes

Before deploying to production:
1. Use proper password hashing (bcrypt)
2. Implement JWT authentication
3. Add input validation and sanitization
4. Set up CORS properly
5. Use environment variables for all secrets
6. Implement rate limiting
7. Add proper error logging
8. Set up file upload handling for documents/images

