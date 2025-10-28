# 🛡️ Surksha - Women Safety App

A comprehensive women's safety mobile application built with **React Native + Expo** and **Node.js**, designed to provide emergency assistance, location tracking, and safety resources.

![App Preview](https://img.shields.io/badge/Platform-iOS%20%7C%20Android-blue)
![Status](https://img.shields.io/badge/Status-Ready%20for%20Testing-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🌟 Features

### 🚨 Emergency Features
- **SOS Alert**: One-tap emergency alert with location sharing
- **Live Location Tracking**: Real-time location sharing with trusted contacts
- **Background Recording**: Record audio/video evidence with timestamps
- **Fake Call**: Simulate incoming calls to escape uncomfortable situations

### 🔒 Safety Resources
- **Safety Tips**: Comprehensive safety guidelines and tips
- **Emergency Contacts**: Quick access to helplines and emergency numbers
- **Legal Information**: Know your rights and legal procedures
- **Self-Defense Guide**: Basic self-defense techniques and tips

### 👥 Contact Management
- **Emergency Contacts**: Add and manage trusted contacts
- **Instant Notifications**: SMS and email alerts to emergency contacts
- **Contact Verification**: Ensure reliable communication channels

## 🏗️ Architecture

### Frontend (React Native + Expo)
- **Framework**: React Native with Expo SDK
- **Navigation**: React Navigation 6
- **UI Components**: React Native Paper
- **State Management**: Context API with useReducer
- **Services**: Axios for API calls, Expo Location, Expo Camera

### Backend (Node.js + Express)
- **Framework**: Express.js with TypeScript support
- **Database**: Firebase Firestore
- **Authentication**: JWT tokens with Firebase Auth
- **File Storage**: Firebase Storage
- **Notifications**: Twilio SMS + Nodemailer Email
- **Security**: Helmet, CORS, Rate limiting

### External Services
- **Database**: Firebase Firestore
- **Authentication**: Firebase Authentication
- **Storage**: Firebase Cloud Storage
- **SMS**: Twilio (optional)
- **Email**: SMTP/Gmail (optional)
- **Maps**: Google Maps/Apple Maps integration

## 📱 Screenshots & Demo

The app includes the following main screens:
- **Authentication**: Login/Register with emergency contact setup
- **Home Dashboard**: Quick access to all safety features
- **SOS Screen**: Emergency alert with location and media capture
- **Live Tracking**: Share real-time location with contacts
- **Safety Resources**: Tips, legal info, and emergency numbers
- **Profile Management**: User settings and emergency contacts

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Expo CLI (`npm install -g @expo/cli`)
- Firebase account
- iPhone with Expo Go app

### 1. Clone and Setup
```bash
# Project is already created at:
cd C:\Users\giris\Surksha

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Firebase
1. Create a Firebase project at https://firebase.google.com/
2. Enable Authentication (Email/Password)
3. Create Firestore database
4. Enable Firebase Storage
5. Download service account JSON
6. Update `backend/.env` with your Firebase configuration

### 3. Start Development Servers

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm start
```

### 4. Test on iPhone
1. Install Expo Go from iOS App Store
2. Scan QR code from terminal
3. App will load on your iPhone

## 🧪 Testing Guide

### Manual Testing Checklist

#### ✅ Authentication Flow
- [ ] User registration with email/password
- [ ] Email validation and error handling
- [ ] Login with existing credentials
- [ ] Logout functionality
- [ ] Token persistence across app restarts

#### ✅ SOS Emergency Features
- [ ] SOS button triggers location access
- [ ] Current location is captured and displayed
- [ ] Emergency message can be customized
- [ ] Photo/video can be attached to SOS
- [ ] Emergency contacts receive notifications
- [ ] SOS history is saved and viewable

#### ✅ Live Tracking
- [ ] Start tracking session with duration
- [ ] Location updates every 10 seconds/10 meters
- [ ] Share URL generated for contacts
- [ ] Stop tracking manually or auto-expire
- [ ] Tracking session viewable by contacts

#### ✅ Fake Call Feature
- [ ] Customize fake caller name and number
- [ ] Fake call interface resembles real call
- [ ] Answer/decline buttons work
- [ ] Can exit to other apps during fake call

#### ✅ Safety Resources
- [ ] Safety tips load correctly
- [ ] Emergency helplines display by country
- [ ] Legal information is accessible
- [ ] Self-defense guide is readable

#### ✅ Contact Management
- [ ] Add emergency contacts with name/phone/email
- [ ] Edit existing contacts
- [ ] Remove contacts
- [ ] Validate contact information

#### ✅ Location Services
- [ ] Location permissions requested properly
- [ ] Accurate location capture (< 50m accuracy)
- [ ] Address reverse geocoding works
- [ ] Location history saved
- [ ] Background location (if permissions granted)

### API Testing

Test backend endpoints using a tool like Postman:

#### Authentication Endpoints
```bash
POST /api/auth/register
POST /api/auth/login
GET /api/auth/profile
GET /api/auth/verify
```

#### SOS Endpoints
```bash
POST /api/sos/trigger
GET /api/sos/history
PATCH /api/sos/:sosId/resolve
```

#### Location Endpoints
```bash
POST /api/location/update
GET /api/location/current
POST /api/location/track/start
POST /api/location/track/stop
```

### Performance Testing
- [ ] App loads within 3 seconds
- [ ] Location capture within 10 seconds
- [ ] API calls complete within 5 seconds
- [ ] No memory leaks during extended use
- [ ] Battery usage is reasonable during tracking

### Security Testing
- [ ] JWT tokens expire properly
- [ ] API endpoints require authentication
- [ ] Input validation prevents injection
- [ ] File uploads are properly validated
- [ ] Location data is transmitted securely

## 🔧 Configuration

### Environment Variables

**Backend (.env)**:
```env
PORT=3000
JWT_SECRET=your_jwt_secret
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
TWILIO_ACCOUNT_SID=your_twilio_sid
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

### Customization Options
- **Theme Colors**: Modify `src/utils/theme.js`
- **API Endpoints**: Update base URLs in service files
- **Emergency Contacts**: Default helplines in safety service
- **Location Settings**: Accuracy and update intervals

## 📦 Project Structure

```
Surksha/
├── backend/
│   ├── config/         # Firebase and database config
│   ├── middleware/     # Authentication middleware
│   ├── routes/         # API routes (auth, sos, location, etc.)
│   ├── utils/          # Utilities (notifications, etc.)
│   ├── server.js       # Express server entry point
│   └── package.json    # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── screens/    # App screens (Home, SOS, etc.)
│   │   ├── components/ # Reusable UI components
│   │   ├── navigation/ # React Navigation setup
│   │   ├── services/   # API service calls
│   │   ├── context/    # Global state management
│   │   └── utils/      # Utilities and themes
│   ├── App.js          # Main app entry point
│   ├── app.json        # Expo configuration
│   └── package.json    # Frontend dependencies
├── INSTALLATION.md     # Detailed setup instructions
└── README.md          # This file
```

## 🚀 Deployment

### Backend Deployment Options
1. **Heroku**: Easy deployment with hobby tier
2. **Railway**: Modern deployment platform
3. **DigitalOcean**: VPS with more control
4. **Firebase Functions**: Serverless option

### Frontend Deployment
1. **Expo Application Services (EAS)**: Build native apps
2. **App Store Connect**: iOS app distribution
3. **Google Play Console**: Android app distribution

### Environment Setup for Production
- Use environment-specific `.env` files
- Enable Firebase security rules
- Set up proper SSL certificates
- Configure production database backups

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📋 Troubleshooting

### Common Issues

**"Network request failed"**: 
- Ensure backend server is running on localhost:3000
- Check that both devices are on same WiFi network
- Verify Windows Firewall allows Node.js

**Location not working**:
- Check location permissions in iPhone Settings
- Ensure Location Services is enabled for Expo Go
- Try requesting permissions again in app

**Firebase errors**:
- Verify `.env` configuration matches Firebase console
- Check service account key is correctly formatted
- Ensure all Firebase services are enabled

**Expo Go connection issues**:
- Try tunnel mode: `npx expo start --tunnel`
- Clear Expo Go cache
- Restart development server

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review Firebase and Expo documentation

## 🙏 Acknowledgments

- **Expo**: For the amazing React Native development platform
- **Firebase**: For backend services and real-time database
- **React Navigation**: For smooth navigation experience
- **React Native Paper**: For beautiful UI components
- **Twilio**: For SMS notification services

---

**⚡ Ready to test? Follow the [Installation Guide](INSTALLATION.md) to get started!**