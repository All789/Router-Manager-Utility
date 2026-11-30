export const DEVELOPER_INFO = {
  name: 'Ismail Nurul Islam',
  country: 'Bangladesh',
  email: 'ranahossain82@gmail.com',
  website: 'https://ismailtgdeveloper.blogspot.com',
  websiteDisplay: 'ismailtgdeveloper.blogspot.com',
  appName: 'Router Manager Utility',
  requestedPackageName: 'com.ismailtg.Router-Manager-Utility',
  androidPackageName: 'com.ismailtg.router_manager_utility',
  versionName: '1.0.0',
  versionCode: 1,
};

export const PRIVACY_POLICY_TEXT = `# Privacy Policy for ${DEVELOPER_INFO.appName}

**Effective Date:** November 30, 2026  
**Last Updated:** November 30, 2026  
**Package ID:** \`${DEVELOPER_INFO.androidPackageName}\` (Requested: \`${DEVELOPER_INFO.requestedPackageName}\`)  
**Developer:** ${DEVELOPER_INFO.name} (${DEVELOPER_INFO.country})

Welcome to **${DEVELOPER_INFO.appName}** ("the Application"), developed by **${DEVELOPER_INFO.name}** in **${DEVELOPER_INFO.country}**, designed to assist users in accessing router gateway administration, measuring broadband speeds, and securely storing local network credentials.

By tapping "Accept & Continue", you acknowledge that you have read and agreed to this Privacy Policy. Access to the Application is restricted unless this policy is accepted.

---

### 1. Zero Personal Data Collection Policy
The Application **does NOT collect, sell, lease, or transmit any personal identification information (PII)** to the developer or any third parties. All network administration tasks, credentials, and notes are processed locally on your device.

---

### 2. Device Permissions & Why They Are Requested

#### A. Location Permission (\`ACCESS_FINE_LOCATION\` / \`ACCESS_COARSE_LOCATION\`)
- **Purpose:** On Android operating systems (Android 6.0 through Android 12), Android requires location permission for apps to read the active Wi-Fi network name (SSID) and BSSID.
- **Explicit Disclosure:** The Application requests Location permission **solely and exclusively** to display your current Wi-Fi network name. The Application **never** queries GPS coordinates, **never** tracks your physical movement, and **never** uploads location data.
- **Android 13+ (API 33+):** Uses \`NEARBY_WIFI_DEVICES\` with \`android:usesPermissionFlags="neverForLocation"\`.

#### B. Wi-Fi & Network State (\`ACCESS_WIFI_STATE\`, \`ACCESS_NETWORK_STATE\`, \`INTERNET\`)
- **Purpose:** Used to read your current network's Default Gateway IP address (e.g., \`192.168.1.1\`), open the router admin interface in your browser, and run internet speed tests (ping, download, upload).

---

### 3. Router Credentials & Notes Storage
Any router usernames, passwords, Wi-Fi keys, or notes entered into the **Credentials Vault** are saved **strictly in local device storage**. No passwords or credentials ever leave your device.

---

### 4. Speed Test Data Transmission
When running a speed test, non-identifying binary packets are exchanged with public CDN edge nodes to calculate latency and Mbps throughput only.

---

### 5. Contact & Developer Information
If you have any questions, feedback, or support requests regarding this Privacy Policy or the Application, please contact the developer directly:
- **Developer Name:** ${DEVELOPER_INFO.name}
- **Location:** ${DEVELOPER_INFO.country}
- **Email:** ${DEVELOPER_INFO.email}
- **Website:** ${DEVELOPER_INFO.website}
`;
