{
  "expo": {
    "name": "Landlord",
    "slug": "landlord",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#0B1E3D"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": false,
      "bundleIdentifier": "com.yourcompany.landlord",
      "infoPlist": {
        "NSCameraUsageDescription": "Landlord uses your camera to capture a live selfie for identity verification (BVN/NIN face match), required before any agent can list a property.",
        "NSLocationWhenInUseUsageDescription": "Landlord checks your live location against the address you're listing, so tenants can trust that the property is real and you were actually there.",
        "NSPhotoLibraryUsageDescription": "Landlord lets you choose photos of your property from your library to show tenants what it actually looks like."
      }
    },
    "android": {
      "package": "com.yourcompany.landlord",
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#0B1E3D"
      },
      "permissions": ["CAMERA", "ACCESS_FINE_LOCATION", "READ_MEDIA_IMAGES", "POST_NOTIFICATIONS"]
    },
    "plugins": [
      [
        "expo-camera",
        { "cameraPermission": "Landlord uses your camera for live selfie identity verification and property photos." }
      ],
      [
        "expo-location",
        { "locationAlwaysAndWhenInUsePermission": "Landlord uses your location once, at the moment you post a listing, to confirm you're really at the property." }
      ],
      [
        "expo-image-picker",
        { "photosPermission": "Landlord lets you pick photos of your property to show tenants." }
      ]
    ],
    "extra": {
      "apiUrl": "https://your-deployed-api.example.com"
    }
  }
}
