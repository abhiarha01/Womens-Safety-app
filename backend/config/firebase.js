const admin = require('firebase-admin');

// Mock Firebase services for demo/testing purposes
const createMockFirebase = () => {
  console.log('⚠️  Using MOCK Firebase services for demo. Set up real Firebase for production!');
  
  // Mock Firestore
  const mockDb = {
    collection: (name) => ({
      doc: (id) => ({
        get: () => Promise.resolve({ exists: false, data: () => null }),
        set: (data) => Promise.resolve({ id }),
        update: (data) => Promise.resolve(),
        ref: { update: (data) => Promise.resolve() }
      }),
      add: (data) => Promise.resolve({ id: 'mock-id-' + Date.now() }),
      where: () => ({ get: () => Promise.resolve({ empty: true, docs: [], size: 0, forEach: () => {} }) }),
      orderBy: () => ({ limit: () => ({ offset: () => ({ get: () => Promise.resolve({ empty: true, docs: [], size: 0 }) }) }) })
    })
  };

  // Mock Auth
  const mockAuth = {
    verifyIdToken: () => Promise.resolve({ uid: 'mock-user' })
  };

  // Mock Messaging
  const mockMessaging = {
    sendMulticast: () => Promise.resolve({ successCount: 1, failureCount: 0 })
  };

  // Mock Storage
  const mockStorage = {
    bucket: () => ({
      file: (name) => ({
        save: () => Promise.resolve(),
        makePublic: () => Promise.resolve(),
        name
      }),
      name: 'mock-bucket'
    })
  };

  return {
    admin: { apps: { length: 1 } },
    db: mockDb,
    auth: mockAuth,
    messaging: mockMessaging,
    storage: mockStorage
  };
};

// Check if we have valid Firebase credentials
const hasValidFirebaseConfig = () => {
  return process.env.FIREBASE_PROJECT_ID && 
         process.env.FIREBASE_PRIVATE_KEY && 
         process.env.FIREBASE_CLIENT_EMAIL &&
         process.env.FIREBASE_PRIVATE_KEY.includes('BEGIN PRIVATE KEY') &&
         !process.env.FIREBASE_PRIVATE_KEY.includes('YOUR_FIREBASE_PRIVATE_KEY_HERE');
};

let db, auth, messaging, storage, adminApp;

if (hasValidFirebaseConfig()) {
  try {
    // Initialize Firebase Admin SDK with real credentials
    const serviceAccount = {
      type: "service_account",
      project_id: process.env.FIREBASE_PROJECT_ID,
      private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
      private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      client_email: process.env.FIREBASE_CLIENT_EMAIL,
      client_id: process.env.FIREBASE_CLIENT_ID,
      auth_uri: process.env.FIREBASE_AUTH_URI,
      token_uri: process.env.FIREBASE_TOKEN_URI,
      auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
      client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${process.env.FIREBASE_CLIENT_EMAIL}`
    };

    if (!admin.apps.length) {
      adminApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: process.env.FIREBASE_DATABASE_URL,
        storageBucket: `${process.env.FIREBASE_PROJECT_ID}.appspot.com`
      });
    }

    db = admin.firestore();
    auth = admin.auth();
    messaging = admin.messaging();
    storage = admin.storage();
    
    console.log('✅ Firebase Admin SDK initialized successfully');
  } catch (error) {
    console.error('❌ Firebase initialization failed, using mock services:', error.message);
    const mockServices = createMockFirebase();
    ({ admin: adminApp, db, auth, messaging, storage } = mockServices);
  }
} else {
  console.log('🔧 No valid Firebase config found, using mock services for demo');
  const mockServices = createMockFirebase();
  ({ admin: adminApp, db, auth, messaging, storage } = mockServices);
}

module.exports = {
  admin: adminApp,
  db,
  auth,
  messaging,
  storage
};
