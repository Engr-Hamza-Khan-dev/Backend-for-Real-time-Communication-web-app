# Fsociety Communication - Real-Time Chat Application

A modern, feature-rich real-time communication platform built with React, Node.js, Socket.IO, and MongoDB.

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## 🚀 Features

### Authentication & Security
- ✅ **Email/Password Registration** with OTP verification
- ✅ **Google OAuth Login** for quick access
- ✅ **Email OTP Verification** - Only verified users can log in
- ✅ **Forgot Password Flow** - Reset password via email link
- ✅ **JWT Authentication** for secure API access

### Real-Time Messaging
- ✅ **Instant Message Delivery** via Socket.IO
- ✅ **Message Status Indicators** - Sent (✓), Delivered (✓✓), Seen (✓✓ blue)
- ✅ **Typing Indicators** - See when someone is typing
- ✅ **Online/Offline Status** - Real-time user presence
- ✅ **Message Edit & Delete** - Edit or delete messages (for me or everyone)

### Communication
- ✅ **WebRTC Audio Calls** - High-quality voice calls
- ✅ **Video Call Support** - Face-to-face communication
- ✅ **Call Signaling** - Peer-to-peer connection setup

### Group Chats
- ✅ **Create Groups** - Chat with multiple people
- ✅ **Group Management** - Add/remove members, leave group
- ✅ **Group Messaging** - Send messages to all members

### File Sharing
- ✅ **Image Upload** - Share photos inline
- ✅ **Document Sharing** - Send PDFs, docs, and other files
- ✅ **File Download** - Download shared files
- ✅ **File Preview** - View images directly in chat

### Profile Management
- ✅ **Update Profile** - Change name and bio
- ✅ **Avatar Upload** - Set profile picture
- ✅ **Profile Sync** - Changes saved to database

## 📋 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database (MongoDB Atlas)
- **Socket.IO** - Real-time communication
- **JWT** - Authentication
- **Nodemailer** - Email service
- **Multer** - File uploads
- **bcrypt** - Password hashing

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Socket.IO Client** - Real-time updates
- **Axios** - HTTP requests
- **React Router** - Navigation
- **Lucide React** - Icons

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- Gmail account (for email service)
- Google OAuth credentials (optional)

### Backend Setup

1. **Navigate to backend directory**
```bash
cd Backend-for-Real-time-Communication-web-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create/update `.env` file:
```env
# Database
MONGO_URI=your_mongodb_connection_string

# Authentication
JWT_SECRET=your_secret_key
GOOGLE_CLIENT_ID=your_google_client_id

# Email Service (Gmail)
EMAIL_USER=your.email@gmail.com
EMAIL_PASS=your_app_specific_password
EMAIL_FROM=Fsociety Communication <your.email@gmail.com>

# Server
PORT=5000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

**Important**: For Gmail, create an [App Password](https://myaccount.google.com/apppasswords) instead of using your regular password.

4. **Start the server**
```bash
npm run dev
```

Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd Frontend-For-Real-Time-Communication-Web-App/Frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## 🧪 Testing Guide

### 1. User Registration & OTP Verification
1. Open `http://localhost:5173`
2. Click "Register"
3. Fill in name, email, and password
4. Check your email for 6-digit OTP
5. Enter OTP on verification page
6. Verify successful redirect to login

### 2. Login
1. Enter registered email and password
2. Verify successful login
3. Try Google OAuth login (optional)

### 3. Password Reset
1. Click "Forgot Password?" on login page
2. Enter your email
3. Check email for reset link
4. Click link and enter new password
5. Login with new password

### 4. Real-Time Messaging
1. Open app in two browser windows
2. Login as different users
3. Start a chat
4. Send messages - verify instant delivery
5. Check message status icons (✓ → ✓✓ → ✓✓ blue)

### 5. Typing Indicator
1. In one window, start typing
2. In other window, see "user is typing..."
3. Stop typing - indicator disappears

### 6. File Sharing
1. Click attachment icon in message input
2. Select an image or document
3. Send the file
4. Verify file appears in chat
5. Click to download/view

### 7. Group Chats
1. Click "Create Group" button
2. Enter group name and description
3. Select members from contacts
4. Create group
5. Send messages in group
6. Verify all members receive messages

### 8. Profile Update
1. Open settings
2. Update name, bio, or avatar
3. Save changes
4. Refresh and verify changes persist

### 9. WebRTC Calls
1. Click call button in chat
2. Accept call in other window
3. Test audio quality
4. Enable video (if supported)
5. End call

## 📁 Project Structure

```
Backend-for-Real-time-Communication-web-app/
├── src/
│   ├── controllers/      # Business logic
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── messageController.js
│   │   └── groupController.js
│   ├── models/          # Database schemas
│   │   ├── User.js
│   │   ├── Message.js
│   │   └── Group.js
│   ├── routes/          # API routes
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── messageRoutes.js
│   │   └── groupRoutes.js
│   ├── middleware/      # Custom middleware
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── utils/           # Utilities
│   │   ├── token.js
│   │   └── emailService.js
│   ├── app.js           # Express app setup
│   └── server.js        # Server & Socket.IO
├── uploads/             # Uploaded files
└── .env                 # Environment variables

Frontend/
├── src/
│   ├── components/
│   │   ├── Auth/        # Authentication pages
│   │   ├── ui/          # Reusable UI components
│   │   ├── ChatWindow.jsx
│   │   ├── Sidebar.jsx
│   │   ├── MessageInput.jsx
│   │   ├── FilePreview.jsx
│   │   └── CreateGroupModal.jsx
│   ├── lib/
│   │   ├── api.js       # API functions
│   │   └── socket.js    # Socket.IO client
│   ├── App.jsx          # Main app component
│   └── main.jsx         # Entry point
└── package.json
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/verify-otp` - Verify email with OTP
- `POST /api/auth/login` - Login user
- `POST /api/auth/google` - Google OAuth login
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Users
- `GET /api/users` - Get all users
- `GET /api/users/me` - Get current user
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/profile` - Update profile
- `POST /api/users/avatar` - Upload avatar

### Messages
- `POST /api/messages/send` - Send message
- `GET /api/messages/:userId` - Get messages with user
- `PUT /api/messages/:id` - Edit message
- `DELETE /api/messages/:id` - Delete message
- `POST /api/messages/upload` - Upload file

### Groups
- `POST /api/groups` - Create group
- `GET /api/groups` - Get user's groups
- `GET /api/groups/:id` - Get group details
- `POST /api/groups/:id/members` - Add member
- `DELETE /api/groups/:id/members` - Remove member
- `POST /api/groups/:id/leave` - Leave group
- `DELETE /api/groups/:id` - Delete group

## 🔄 Socket.IO Events

### Client → Server
- `join` - Join user room
- `send-message` - Send real-time message
- `typing` - User started typing
- `stop-typing` - User stopped typing
- `message-delivered` - Message delivered
- `message-seen` - Message seen
- `call-offer` - WebRTC call offer
- `call-answer` - WebRTC call answer
- `ice-candidate` - WebRTC ICE candidate

### Server → Client
- `new-message` - New message received
- `user-status-change` - User online/offline
- `message-status-update` - Message status changed
- `typing` - User is typing
- `stop-typing` - User stopped typing
- `message-updated` - Message edited
- `message-deleted` - Message deleted
- `call-offer` - Incoming call offer
- `call-answer` - Call answer received
- `ice-candidate` - ICE candidate received

## 🐛 Troubleshooting

### Email not sending
- Verify `EMAIL_USER` and `EMAIL_PASS` in `.env`
- Use Gmail App Password, not regular password
- Check spam folder

### Socket.IO not connecting
- Ensure backend is running on port 5000
- Check CORS configuration in `server.js`
- Verify frontend URL matches in backend

### File upload failing
- Check `uploads/` directory exists
- Verify file size under 10MB
- Check file type is allowed

### MongoDB connection error
- Verify `MONGO_URI` is correct
- Check MongoDB Atlas whitelist
- Ensure database user has permissions

## 📝 License

MIT License - feel free to use this project for learning or commercial purposes.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🙏 Acknowledgments

- Socket.IO for real-time communication
- MongoDB Atlas for database hosting
- Tailwind CSS for beautiful styling
- React team for amazing framework

---

**Built with ❤️ by Fsociety Team**
