# Skill Trade Portal

A comprehensive platform connecting customers with skilled workers for various services. Built with React Native (Expo) and Node.js backend with Supabase PostgreSQL database.

## 🚀 Features

- **Multi-role System**: Support for Customers, Workers, and Admins
- **Service Requests**: Customers can create and manage service requests
- **Job Management**: Workers can view and manage assigned jobs
- **Real-time Messaging**: Built-in chat system for communication
- **Reviews & Ratings**: Service rating and review system
- **Admin Dashboard**: Comprehensive admin panel for managing users and requests
- **Document Verification**: Worker document upload and verification system

## 📋 Tech Stack

### Frontend
- React Native (Expo)
- React Navigation
- AsyncStorage
- Expo Notifications
- React Native Chart Kit

### Backend
- Node.js (Express)
- PostgreSQL (Supabase)
- JWT Authentication
- Twilio SMS Integration
- Multer (File Uploads)

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI
- Supabase account
- (Optional) Twilio account for SMS

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/laminkamara/skill-trade-pota.git
cd skill-trade-portal
```

2. **Install Frontend Dependencies**
```bash
npm install
```

3. **Install Backend Dependencies**
```bash
cd backend
npm install
```

4. **Configure Environment Variables**

Create a `.env` file in the `backend` directory using `ENV_TEMPLATE.txt` as a reference:
```env
DB_HOST=your_supabase_host
DB_USER=your_supabase_user
DB_PASSWORD=your_supabase_password
DB_NAME=your_database_name
DB_PORT=5432
JWT_SECRET=your_jwt_secret
PORT=5000
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_number
```

5. **Setup Database**
```bash
cd backend
npm run seed
```

6. **Start Backend Server**
```bash
npm run dev
```

7. **Start Frontend**
```bash
# In the root directory
npm start
```

## 📱 Running the App

- **iOS**: `npm run ios`
- **Android**: `npm run android`
- **Web**: `npm run web`

## 🧪 Test Credentials

After seeding the database:

**Customer:**
- Email: `jane.doe@example.com`
- Password: `customer123`

**Worker:**
- Email: `alex.t@example.com`
- Password: `worker123`

**Admin:**
- Email: `admin@skilltradeportal.com`
- Password: `admin123`

## 📚 Documentation

- [Complete Setup Guide](./COMPLETE_SETUP_GUIDE.md) - Detailed setup instructions
- [Backend README](./backend/README.md) - Backend API documentation

## 🗂️ Project Structure

```
skill-trade-portal/
├── backend/          # Node.js backend API
│   ├── config/       # Configuration files
│   ├── database/     # Database schema and seeds
│   ├── routes/       # API routes
│   └── utils/        # Utility functions
├── src/
│   ├── components/   # Reusable components
│   ├── screens/      # Screen components
│   ├── navigation/   # Navigation setup
│   ├── services/     # API services
│   └── theme/        # Theme configuration
└── assets/           # Images and icons
```

## 🔗 API Endpoints

See [Backend README](./backend/README.md) for complete API documentation.

## 📝 License

This project is private and proprietary.

## 👤 Author

Lamin Kamara

## 🙏 Acknowledgments

Built with Expo, React Native, and Supabase.

