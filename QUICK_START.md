# 🚀 QUICK START - Connect to iPhone NOW!

Follow these steps to get the app running on your iPhone in the next 15 minutes.

## Step 1: Install Required Software (5 minutes)

### On Windows:
1. **Download and install Node.js**: https://nodejs.org/ (LTS version)
2. **Install Expo CLI**:
   ```bash
   npm install -g @expo/cli
   ```

### On iPhone:
1. **Download "Expo Go"** from the iOS App Store
2. **Connect to same WiFi** as your Windows computer

## Step 2: Setup Firebase (5 minutes)

1. **Go to**: https://firebase.google.com/
2. **Click "Get Started"** and sign in with Google
3. **Create new project**: Name it "surksha-demo"
4. **Enable Authentication**:
   - Go to Authentication → Get Started
   - Sign-in method → Enable Email/Password
5. **Create Database**:
   - Go to Firestore Database → Create Database
   - Choose "Test mode" → Next → Done
6. **Get Config**:
   - Project Settings → Service Accounts
   - Generate New Private Key → Download JSON file

## Step 3: Configure Project (2 minutes)

1. **Open the downloaded JSON file** and copy these values:
   - `project_id`
   - `private_key_id`
   - `private_key`
   - `client_email`
   - `client_id`

2. **Edit the file**: `C:\Users\giris\Surksha\backend\.env`
3. **Replace these lines**:
   ```env
   FIREBASE_PROJECT_ID=your-actual-project-id-here
   FIREBASE_PRIVATE_KEY_ID=your-private-key-id-here
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-actual-private-key-here\n-----END PRIVATE KEY-----"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
   FIREBASE_CLIENT_ID=your-client-id-here
   ```

## Step 4: Start the App (3 minutes)

### Terminal 1 - Backend:
```bash
cd C:\Users\giris\Surksha\backend
npm install
npm run dev
```

Wait for: "🚀 Surksha API server running on port 3000"

### Terminal 2 - Frontend:
```bash
cd C:\Users\giris\Surksha\frontend  
npm install
npm start
```

Wait for QR code to appear!

## Step 5: Connect iPhone

1. **Open Expo Go** on your iPhone
2. **Scan the QR code** from your terminal
3. **Wait for app to load** (1-2 minutes)
4. **Allow location permissions** when prompted

## 🎉 Success!

You should now see the Surksha app on your iPhone!

### First Test:
1. **Register** a new account
2. **Add an emergency contact** (use your email)
3. **Try the SOS button** (it will ask for location permission)
4. **Check your email** for the emergency alert

## 🚨 Troubleshooting

**QR Code won't scan?**
- Make sure both devices are on the same WiFi
- Try typing the URL manually in Expo Go

**"Network request failed"?**
- Check that backend shows "server running on port 3000"
- Restart both terminals if needed

**Location not working?**
- Go to iPhone Settings → Privacy → Location Services
- Make sure it's enabled for Expo Go

**Firebase errors?**
- Double-check your `.env` file has the correct values
- Make sure you enabled Authentication and Firestore in Firebase Console

**Still stuck?** Check the full [INSTALLATION.md](INSTALLATION.md) guide.

---

**🎯 Goal**: Get the app running on your iPhone and test the SOS feature!

**⏱️ Time**: Should take 10-15 minutes total