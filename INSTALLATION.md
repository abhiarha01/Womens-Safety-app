# Surksha Women Safety App - Installation Guide

This guide will help you set up and run the complete Surksha Women Safety App on Windows, with preview capability on iPhone using Expo Go.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Firebase Setup](#firebase-setup)
3. [Backend Setup](#backend-setup)
4. [Frontend Setup](#frontend-setup)
5. [Running the Application](#running-the-application)
6. [Testing on iPhone](#testing-on-iphone)
7. [Optional Services Setup](#optional-services-setup)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

Before starting, ensure you have the following installed on your Windows machine:

### 1. Install Node.js
- Download and install Node.js (LTS version) from: https://nodejs.org/
- Verify installation by opening Command Prompt/PowerShell and running:
  ```bash
  node --version
  npm --version
  ```

### 2. Install Git
- Download and install Git from: https://git-scm.com/download/win
- Verify installation:
  ```bash
  git --version
  ```

### 3. Install Expo CLI
```bash
npm install -g @expo/cli
```

### 4. Install Expo Go on iPhone
- Download "Expo Go" from the iOS App Store
- This will allow you to preview the app on your iPhone

### 5. Create Accounts
- **Firebase Account**: https://firebase.google.com/
- **Expo Account**: https://expo.dev/ (optional but recommended)

## Firebase Setup

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: `surksha-demo` (or your preferred name)
4. Disable Google Analytics for now (optional)
5. Click "Create Project"

### 2. Enable Authentication
1. In your Firebase project, go to "Authentication"
2. Click "Get Started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password"

### 3. Create Firestore Database
1. Go to "Firestore Database"
2. Click "Create Database"
3. Choose "Start in test mode"
4. Select a location close to you

### 4. Generate Service Account Key
1. Go to Project Settings (gear icon) > "Service Accounts"
2. Click "Generate New Private Key"
3. Download the JSON file
4. Keep this file secure - you'll need it for backend configuration

### 5. Enable Firebase Storage (for SOS media)
1. Go to "Storage" in Firebase Console
2. Click "Get Started"
3. Choose "Start in test mode"

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd C:\Users\giris\Surksha\backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
1. Open the `.env` file in the backend directory
2. Replace the Firebase configuration with your project details from the service account JSON:

```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your-actual-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour actual private key here\n-----END PRIVATE KEY-----"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com

# Generate a strong JWT secret
JWT_SECRET=your_super_secure_jwt_secret_here_make_it_long_and_random
```

**Important**: Replace all placeholder values with actual values from your Firebase service account JSON file.

### 4. Start Backend Server
```bash
npm run dev
```

The server should start on http://localhost:3000. You should see:
```
🚀 Surksha API server running on port 3000
📍 Health check: http://localhost:3000/health
```

### 5. Test Backend
Open your browser and go to: http://localhost:3000/health
You should see a JSON response confirming the server is running.

## Frontend Setup

### 1. Open New Terminal/Command Prompt
Keep the backend server running and open a new terminal.

### 2. Navigate to Frontend Directory
```bash
cd C:\Users\giris\Surksha\frontend
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start Expo Development Server
```bash
npm start
```

This will start the Expo development server and show a QR code.

## Running the Application

### 1. Backend Server
Ensure your backend server is running on http://localhost:3000

### 2. Frontend Development Server
Ensure Expo is running and showing the QR code

### 3. Network Configuration
Both your Windows computer and iPhone must be on the same WiFi network for the app to work properly.

## Testing on iPhone

### 1. Install Expo Go
Download "Expo Go" from the iOS App Store

### 2. Connect to Development Server
1. Open Expo Go on your iPhone
2. Scan the QR code displayed in your terminal/command prompt
3. The app should start downloading and then launch

### 3. Alternative Connection Methods
If QR code doesn't work:
1. Make note of the local IP address shown in the Expo output (e.g., exp://192.168.1.100:8081)
2. In Expo Go, manually enter this URL

### 4. App Features to Test

#### Registration/Login
1. Create a new account with your email
2. Add emergency contacts
3. Test login/logout

#### SOS Feature
1. Go to Home screen
2. Tap "SOS" button
3. Allow location permissions
4. The app should get your location and show confirmation

#### Live Tracking
1. Tap "Track Me" from home screen
2. Allow location permissions
3. Start tracking session
4. Share the tracking URL with contacts

#### Fake Call
1. Tap "Fake Call" button
2. Customize caller details
3. Test the fake incoming call

#### Safety Tips
1. Navigate to Safety Tips
2. Browse different categories of safety information

## Optional Services Setup

### SMS Notifications (Twilio)
1. Sign up at https://www.twilio.com/
2. Get Account SID, Auth Token, and phone number
3. Add to `.env` file:
```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

### Email Notifications (Gmail)
1. Enable 2-factor authentication on your Gmail account
2. Generate an "App Password" in Google Account settings
3. Add to `.env` file:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

## Troubleshooting

### Common Issues

#### 1. "Module not found" errors
```bash
# In frontend directory
npm install
# In backend directory
npm install
```

#### 2. "Network request failed" in app
- Ensure both devices are on same WiFi
- Check if backend server is running on localhost:3000
- Try restarting Expo development server

#### 3. Location permissions not working
- Check that location permissions are enabled in iPhone Settings > Privacy & Security > Location Services

#### 4. Firebase connection errors
- Verify Firebase configuration in `.env` file
- Check Firebase project settings
- Ensure Firestore and Authentication are enabled

#### 5. Expo Go can't connect
- Check Windows Firewall settings
- Try using the tunnel option: `npx expo start --tunnel`
- Ensure both devices are on same network

#### 6. Backend server won't start
- Check if port 3000 is already in use
- Verify all dependencies are installed
- Check `.env` file configuration

### Getting Help
- Check the logs in both terminal windows for error messages
- Ensure all required services (Firebase, etc.) are properly configured
- Try restarting both backend and frontend servers

### Development Tips
1. Use `npm run dev` for backend to enable auto-restart on changes
2. The Expo app supports hot reloading - changes appear immediately
3. Use browser developer tools to debug network requests
4. Check Firebase Console for database and authentication logs

## Next Steps
Once everything is running:
1. Test all features thoroughly
2. Add your actual emergency contacts
3. Configure optional services (SMS, email) for full functionality
4. Consider deploying to a cloud service for production use

## Security Notes
- Never commit `.env` files to version control
- Use strong, unique passwords for all services
- Keep Firebase service account keys secure
- Use HTTPS in production deployments