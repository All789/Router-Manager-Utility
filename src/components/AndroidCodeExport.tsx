import { useState } from 'react';
import { Copy, Check, Download, PackageCheck, AlertCircle, FolderOutput } from 'lucide-react';
import { buildZipBlob } from '../utils/zipBuilder';
import { DEVELOPER_INFO } from '../data/privacyPolicy';

type CodeTabKey = 'properties' | 'gradle' | 'viewmodel' | 'network' | 'speedtest' | 'compose' | 'workflow' | 'script';

export function AndroidCodeExport() {
  const [activeCodeFile, setActiveCodeFile] = useState<CodeTabKey>('properties');
  const [copied, setCopied] = useState(false);
  const [versionName, setVersionName] = useState(DEVELOPER_INFO.versionName);
  const [versionCode, setVersionCode] = useState(DEVELOPER_INFO.versionCode);
  const [outsideDir, setOutsideDir] = useState('../apk-releases');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const sanitizedVersion = versionName.trim().replace(/[^a-zA-Z0-9._-]/g, '') || '1.0.0';
  const apkFilename = `RouterManagerUtility-v${sanitizedVersion}.apk`;

  const gradlePropertiesContent = `# Project-wide Gradle settings.
org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
org.gradle.parallel=true
org.gradle.caching=true

# Enable AndroidX & Jetifier (Fixes checkReleaseAarMetadata AndroidX runtime classpath errors)
android.useAndroidX=true
android.enableJetifier=true

kotlin.code.style=official
android.nonTransitiveRClass=true`;

  const rootGradleContent = `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.0" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.0" apply false
}`;

  const gradleContent = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    // Normalized from ${DEVELOPER_INFO.requestedPackageName} (Android package IDs cannot contain hyphens)
    namespace = "${DEVELOPER_INFO.androidPackageName}"
    compileSdk = 35

    defaultConfig {
        applicationId = "${DEVELOPER_INFO.androidPackageName}"
        minSdk = 24
        targetSdk = 34
        versionCode = ${versionCode}
        versionName = "${sanitizedVersion}"
    }

    // Ensure a SINGLE universal APK file (disable ABI & density splits)
    splits {
        abi { isEnable = false }
        density { isEnable = false }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.getByName("debug")
        }
    }

    applicationVariants.all {
        val variant = this
        variant.outputs.all {
            val output = this as com.android.build.gradle.internal.api.BaseVariantOutputImpl
            output.outputFileName = "RouterManagerUtility-v\${variant.versionName}.apk"
        }
    }

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

tasks.register<Copy>("exportSingleApkOutsideRoot") {
    dependsOn("assembleRelease")
    from(layout.buildDirectory.dir("outputs/apk/release")) {
        include("*.apk")
    }
    into(layout.projectDirectory.dir("../${outsideDir}"))
    doLast {
        println("Single APK exported outside root to: ${outsideDir}/${apkFilename}")
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.2")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.2")
    implementation("androidx.activity:activity-compose:1.9.0")

    implementation(platform("androidx.compose:compose-bom:2024.06.00"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.material3:material3")

    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")
}`;

  const viewModelCode = `package ${DEVELOPER_INFO.androidPackageName}.ui

import android.app.Application
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import ${DEVELOPER_INFO.androidPackageName}.utils.NetworkUtils
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class NetworkUiState(
    val gatewayIp: String = "192.168.1.1",
    val localIp: String = "192.168.1.100",
    val ssid: String = "<Not Connected>",
    val isWifiConnected: Boolean = false,
    val isLoading: Boolean = false
)

class RouterViewModel(application: Application) : AndroidViewModel(application) {

    private val _uiState = MutableStateFlow(NetworkUiState())
    val uiState: StateFlow<NetworkUiState> = _uiState.asStateFlow()

    init {
        loadCurrentNetworkInfo()
    }

    fun loadCurrentNetworkInfo() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true)
            val context = getApplication<Application>().applicationContext

            val gateway = NetworkUtils.getGatewayIp(context) ?: "192.168.1.1"
            val localIp = NetworkUtils.getLocalIpAddress() ?: "192.168.1.100"
            val isWifi = NetworkUtils.isWifiConnected(context)
            val ssid = if (isWifi) NetworkUtils.getWifiSsid(context) else "No Wi-Fi"

            _uiState.value = NetworkUiState(
                gatewayIp = gateway,
                localIp = localIp,
                ssid = ssid,
                isWifiConnected = isWifi,
                isLoading = false
            )
        }
    }

    fun openRouterAdmin(context: Context, ip: String = _uiState.value.gatewayIp) {
        openExternalUrl(context, if (ip.startsWith("http://") || ip.startsWith("https://")) ip else "http://$ip")
    }

    fun openExternalUrl(context: Context, url: String) {
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            context.startActivity(intent)
        } catch (e: Exception) {
            Toast.makeText(context, "Cannot open link: \${e.message}", Toast.LENGTH_SHORT).show()
        }
    }

    fun sendSupportEmail(context: Context, name: String, subject: String, body: String) {
        try {
            val intent = Intent(Intent.ACTION_SENDTO).apply {
                data = Uri.parse("mailto:${DEVELOPER_INFO.email}")
                putExtra(Intent.EXTRA_SUBJECT, subject)
                putExtra(Intent.EXTRA_TEXT, "From: $name\\n\\n$body")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            context.startActivity(intent)
        } catch (e: Exception) {
            Toast.makeText(context, "No email app found", Toast.LENGTH_SHORT).show()
        }
    }
}`;

  const networkCode = `package ${DEVELOPER_INFO.androidPackageName}.utils

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.wifi.WifiManager
import android.os.Build
import android.text.format.Formatter
import java.net.Inet4Address
import java.net.NetworkInterface

object NetworkUtils {

    fun getGatewayIp(context: Context): String? {
        val connectivityManager = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
            ?: return null

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val activeNetwork = connectivityManager.activeNetwork ?: return getLegacyGateway(context)
            val linkProperties = connectivityManager.getLinkProperties(activeNetwork) ?: return getLegacyGateway(context)

            for (route in linkProperties.routes) {
                if (route.isDefaultRoute && route.gateway is Inet4Address) {
                    return route.gateway?.hostAddress
                }
            }
        }

        return getLegacyGateway(context)
    }

    @Suppress("DEPRECATION")
    private fun getLegacyGateway(context: Context): String? {
        return try {
            val wifiManager = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as? WifiManager
                ?: return "192.168.1.1"
            val dhcpInfo = wifiManager.dhcpInfo ?: return "192.168.1.1"
            if (dhcpInfo.gateway == 0) "192.168.1.1"
            else Formatter.formatIpAddress(dhcpInfo.gateway)
        } catch (e: Exception) {
            "192.168.1.1"
        }
    }

    fun isWifiConnected(context: Context): Boolean {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return false
        val network = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(network) ?: return false
        return caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
    }

    @Suppress("DEPRECATION")
    fun getWifiSsid(context: Context): String {
        return try {
            val wm = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as? WifiManager
            val info = wm?.connectionInfo
            val rawSsid = info?.ssid ?: "<Unknown SSID>"
            if (rawSsid.startsWith("\\"") && rawSsid.endsWith("\\"")) {
                rawSsid.substring(1, rawSsid.length - 1)
            } else rawSsid
        } catch (e: Exception) {
            "<Location Permission Required>"
        }
    }

    fun getLocalIpAddress(): String? {
        try {
            val interfaces = NetworkInterface.getNetworkInterfaces()
            while (interfaces.hasMoreElements()) {
                val intf = interfaces.nextElement()
                val addrs = intf.inetAddresses
                while (addrs.hasMoreElements()) {
                    val addr = addrs.nextElement()
                    if (!addr.isLoopbackAddress && addr is Inet4Address) {
                        return addr.hostAddress
                    }
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return null
    }
}`;

  const speedTestCode = `package ${DEVELOPER_INFO.androidPackageName}.speedtest

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.InputStream
import java.util.concurrent.TimeUnit
import kotlin.math.abs

class SpeedTestManager {

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .build()

    suspend fun measurePing(testUrl: String = "https://www.google.com/generate_204"): Pair<Long, Long> = withContext(Dispatchers.IO) {
        val samples = mutableListOf<Long>()
        val request = Request.Builder().url(testUrl).head().build()

        repeat(5) {
            val start = System.currentTimeMillis()
            try {
                client.newCall(request).execute().close()
                samples.add(System.currentTimeMillis() - start)
            } catch (e: Exception) {
                samples.add(50L)
            }
        }

        val minPing = samples.minOrNull() ?: 30L
        var jitterSum = 0L
        for (i in 1 until samples.size) {
            jitterSum += abs(samples[i] - samples[i - 1])
        }
        val jitter = if (samples.size > 1) jitterSum / (samples.size - 1) else 2L
        Pair(minPing, jitter)
    }

    suspend fun measureDownload(
        targetUrl: String = "https://speed.cloudflare.com/__down?bytes=25000000",
        onProgress: (currentMbps: Double) -> Unit
    ): Double = withContext(Dispatchers.IO) {
        val request = Request.Builder().url(targetUrl).build()
        var totalBytes = 0L
        val startTime = System.currentTimeMillis()

        try {
            client.newCall(request).execute().use { response ->
                val body = response.body ?: return@withContext 0.0
                val stream: InputStream = body.byteStream()
                val buffer = ByteArray(8192)
                var bytesRead: Int

                while (stream.read(buffer).also { bytesRead = it } != -1) {
                    totalBytes += bytesRead
                    val elapsedSec = (System.currentTimeMillis() - startTime) / 1000.0
                    if (elapsedSec > 0.2) {
                        onProgress((totalBytes * 8) / (elapsedSec * 1_000_000))
                    }
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }

        val totalTimeSec = (System.currentTimeMillis() - startTime) / 1000.0
        if (totalTimeSec > 0) (totalBytes * 8) / (totalTimeSec * 1_000_000) else 0.0
    }

    suspend fun measureUpload(
        targetUrl: String = "https://speed.cloudflare.com/__up",
        onProgress: (currentMbps: Double) -> Unit
    ): Double = withContext(Dispatchers.IO) {
        val payload = ByteArray(1024 * 1024)
        val body = payload.toRequestBody("application/octet-stream".toMediaType())
        var totalBytes = 0L
        val startTime = System.currentTimeMillis()

        repeat(4) {
            try {
                val request = Request.Builder().url(targetUrl).post(body).build()
                client.newCall(request).execute().close()
                totalBytes += payload.size
                val elapsedSec = (System.currentTimeMillis() - startTime) / 1000.0
                if (elapsedSec > 0.1) {
                    onProgress((totalBytes * 8) / (elapsedSec * 1_000_000))
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        val totalTimeSec = (System.currentTimeMillis() - startTime) / 1000.0
        if (totalTimeSec > 0) (totalBytes * 8) / (totalTimeSec * 1_000_000) else 0.0
    }
}`;

  const composeCode = `package ${DEVELOPER_INFO.androidPackageName}.ui

import android.content.Context
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ${DEVELOPER_INFO.androidPackageName}.speedtest.SpeedTestManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun RouterManagerAppRoot(viewModel: RouterViewModel) {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("router_manager_prefs", Context.MODE_PRIVATE) }

    var introFinished by remember { mutableStateOf(false) }
    var privacyAccepted by remember { mutableStateOf(prefs.getBoolean("privacy_accepted_v1", false)) }
    var privacyDeclined by remember { mutableStateOf(false) }

    if (!introFinished) {
        LaunchedEffect(Unit) {
            delay(2200)
            introFinished = true
        }
        IntroSplashScreen(onContinue = { introFinished = true })
        return
    }

    if (!privacyAccepted) {
        PrivacyPolicyGateScreen(
            declined = privacyDeclined,
            onAccept = {
                prefs.edit().putBoolean("privacy_accepted_v1", true).apply()
                privacyAccepted = true
                privacyDeclined = false
            },
            onDecline = { privacyDeclined = true },
            onReviewAgain = { privacyDeclined = false }
        )
        return
    }

    RouterAdminMainScreen(viewModel = viewModel)
}

@Composable
fun IntroSplashScreen(onContinue: () -> Unit) {
    Surface(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier.fillMaxSize().padding(24.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(text = "${DEVELOPER_INFO.appName}", fontSize = 26.sp, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(8.dp))
            Text(text = "v${sanitizedVersion} · ${DEVELOPER_INFO.requestedPackageName}", fontSize = 12.sp)
            Spacer(modifier = Modifier.height(24.dp))
            Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(20.dp).fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(text = "Developer by", fontSize = 12.sp)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(text = "${DEVELOPER_INFO.name}", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                    Text(text = "${DEVELOPER_INFO.country} · ${DEVELOPER_INFO.websiteDisplay}", fontSize = 12.sp)
                }
            }
            Spacer(modifier = Modifier.height(20.dp))
            OutlinedButton(onClick = onContinue) { Text("Continue") }
        }
    }
}

@Composable
fun PrivacyPolicyGateScreen(
    declined: Boolean,
    onAccept: () -> Unit,
    onDecline: () -> Unit,
    onReviewAgain: () -> Unit
) {
    var checked by remember { mutableStateOf(false) }

    Surface(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier.fillMaxSize().padding(20.dp).verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            if (declined) {
                Text(text = "Access Restricted", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.error)
                Text(text = "You must accept the Privacy Policy to enter ${DEVELOPER_INFO.appName}. Access is blocked until accepted.")
                Button(onClick = onReviewAgain, modifier = Modifier.fillMaxWidth()) { Text("Review & Accept Privacy Policy") }
            } else {
                Text(text = "Privacy Policy", fontSize = 22.sp, fontWeight = FontWeight.Bold)
                Text(text = "Please read and accept the Privacy Policy before opening the app.")
                Card(shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                    Text(
                        text = "${DEVELOPER_INFO.appName} (${DEVELOPER_INFO.androidPackageName})\\nDeveloper: ${DEVELOPER_INFO.name}, ${DEVELOPER_INFO.country}\\nEmail: ${DEVELOPER_INFO.email}\\nWebsite: ${DEVELOPER_INFO.website}\\n\\n1. No personal data is collected or uploaded.\\n2. Location permission is used solely to read Wi-Fi SSID on Android.\\n3. Router passwords and notes stay locally on your device.",
                        modifier = Modifier.padding(16.dp),
                        fontSize = 13.sp
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = checked, onCheckedChange = { checked = it })
                    Text(text = "I have read and accept the Privacy Policy", fontSize = 13.sp)
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    OutlinedButton(onClick = onDecline, modifier = Modifier.weight(1f)) { Text("Decline") }
                    Button(enabled = checked, onClick = onAccept, modifier = Modifier.weight(1f)) { Text("Accept & Enter") }
                }
            }
        }
    }
}

@Composable
fun RouterAdminMainScreen(viewModel: RouterViewModel) {
    val state by viewModel.uiState.collectAsState()
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val speedManager = remember { SpeedTestManager() }

    var pingMs by remember { mutableLongStateOf(0L) }
    var downloadMbps by remember { mutableDoubleStateOf(0.0) }
    var uploadMbps by remember { mutableDoubleStateOf(0.0) }
    var testing by remember { mutableStateOf(false) }

    val prefs = remember { context.getSharedPreferences("router_notes", Context.MODE_PRIVATE) }
    var routerNotes by remember { mutableStateOf(prefs.getString("notes", "User: admin\\nPass: admin") ?: "") }
    var contactName by remember { mutableStateOf("") }
    var contactSubject by remember { mutableStateOf("Router Manager Utility Inquiry") }
    var contactMessage by remember { mutableStateOf("") }

    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text(text = "CURRENT GATEWAY IP · v${sanitizedVersion}", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                Text(text = state.gatewayIp, fontSize = 28.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(vertical = 4.dp))
                Text(text = "Connected Network: \${state.ssid}", fontSize = 14.sp)
                Spacer(modifier = Modifier.height(16.dp))
                Button(onClick = { viewModel.openRouterAdmin(context, state.gatewayIp) }, modifier = Modifier.fillMaxWidth()) {
                    Text(text = "Open Router Admin Page (\${state.gatewayIp})")
                }
            }
        }

        Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(text = "SPEED TEST", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                Text(text = "Ping: $pingMs ms  |  Download: \${"%.1f".format(downloadMbps)} Mbps  |  Upload: \${"%.1f".format(uploadMbps)} Mbps")
                Button(
                    enabled = !testing,
                    onClick = {
                        testing = true
                        scope.launch {
                            val (p, _) = speedManager.measurePing()
                            pingMs = p
                            downloadMbps = speedManager.measureDownload { downloadMbps = it }
                            uploadMbps = speedManager.measureUpload { uploadMbps = it }
                            testing = false
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                ) { Text(text = if (testing) "Testing..." else "Run Speed Test") }
            }
        }

        Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(text = "ROUTER CREDENTIALS & LOGIN STEPS", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                OutlinedTextField(
                    value = routerNotes,
                    onValueChange = { routerNotes = it; prefs.edit().putString("notes", it).apply() },
                    modifier = Modifier.fillMaxWidth().height(110.dp),
                    label = { Text("Username, Password & Login Steps") }
                )
            }
        }

        Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(text = "CONTACT DEVELOPER", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                Text(text = "Developer: ${DEVELOPER_INFO.name} · ${DEVELOPER_INFO.country}", fontWeight = FontWeight.SemiBold)
                Text(text = "Email: ${DEVELOPER_INFO.email}", fontSize = 13.sp)
                Text(text = "Website: ${DEVELOPER_INFO.website}", fontSize = 13.sp)
                OutlinedButton(onClick = { viewModel.openExternalUrl(context, "${DEVELOPER_INFO.website}") }, modifier = Modifier.fillMaxWidth()) {
                    Text("Visit Developer Website")
                }
                OutlinedTextField(value = contactName, onValueChange = { contactName = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Your Name") })
                OutlinedTextField(value = contactSubject, onValueChange = { contactSubject = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Subject") })
                OutlinedTextField(value = contactMessage, onValueChange = { contactMessage = it }, modifier = Modifier.fillMaxWidth().height(100.dp), label = { Text("Message") })
                Button(
                    enabled = contactMessage.isNotBlank(),
                    onClick = { viewModel.sendSupportEmail(context, contactName, contactSubject, contactMessage) },
                    modifier = Modifier.fillMaxWidth()
                ) { Text("Send Email to ${DEVELOPER_INFO.email}") }
            }
        }
    }
}`;

  const workflowCode = `name: Build Single Versioned APK (v${sanitizedVersion})

on:
  push:
    branches: [ main ]
  workflow_dispatch:

jobs:
  build-single-apk:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: android-app
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v3

      - name: Build Single Universal Release APK & Copy Outside Android Root
        run: |
          gradle exportSingleApkOutsideRoot
          ls -lh ../${outsideDir}/${apkFilename}

      - name: Upload Single APK Artifact (${apkFilename})
        uses: actions/upload-artifact@v4
        with:
          name: ${apkFilename}
          path: apk-releases/${apkFilename}`;

  const buildScriptCode = `#!/usr/bin/env bash
set -euo pipefail

VERSION_NAME="${sanitizedVersion}"
APK_NAME="RouterManagerUtility-v\${VERSION_NAME}.apk"
OUTPUT_DIR="${outsideDir}"

echo "Building single universal APK (version: \${VERSION_NAME})..."
./gradlew :app:exportSingleApkOutsideRoot

mkdir -p "\${OUTPUT_DIR}"
cp -f "app/build/outputs/apk/release/\${APK_NAME}" "\${OUTPUT_DIR}/\${APK_NAME}"

echo "Single APK ready outside project root: \${OUTPUT_DIR}/\${APK_NAME}"`;

  const codeSnippets: Record<CodeTabKey, { filename: string; code: string; desc: string }> = {
    properties: {
      filename: 'gradle.properties',
      desc: 'Enables android.useAndroidX=true and android.enableJetifier=true to prevent checkReleaseAarMetadata AndroidX classpath failures.',
      code: gradlePropertiesContent,
    },
    gradle: {
      filename: 'app/build.gradle.kts',
      desc: `Package: ${DEVELOPER_INFO.androidPackageName} · compileSdk 35 · versionName="${sanitizedVersion}" · Single APK output: ${outsideDir}/${apkFilename}`,
      code: gradleContent,
    },
    viewmodel: {
      filename: 'RouterViewModel.kt',
      desc: 'ViewModel managing network info, gateway launch, website link, and email support intents.',
      code: viewModelCode,
    },
    network: {
      filename: 'NetworkUtils.kt',
      desc: 'Gateway IP extraction via ConnectivityManager and DhcpInfo fallback.',
      code: networkCode,
    },
    speedtest: {
      filename: 'SpeedTestManager.kt',
      desc: 'Speed test engine measuring Ping, Download Mbps, and Upload Mbps.',
      code: speedTestCode,
    },
    compose: {
      filename: 'MainScreen.kt',
      desc: 'Jetpack Compose UI with Intro Splash ("Developer by Ismail Nurul Islam"), Mandatory Privacy Policy Gate, Gateway, Speed Test, Notes, and Contact Form.',
      code: composeCode,
    },
    workflow: {
      filename: '.github/workflows/build-apk.yml',
      desc: 'GitHub Actions workflow to compile the single APK in the cloud automatically.',
      code: workflowCode,
    },
    script: {
      filename: 'build_single_apk.sh',
      desc: `Shell build script outputting ${apkFilename} outside the root folder (${outsideDir}/).`,
      code: buildScriptCode,
    },
  };

  const currentSnippet = codeSnippets[activeCodeFile];

  const copyCode = () => {
    navigator.clipboard.writeText(currentSnippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadSnippet = () => {
    const blob = new Blob([currentSnippet.code], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentSnippet.filename.split('/').pop() || 'file.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadFullAndroidProjectZip = () => {
    const manifestXml = `<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${DEVELOPER_INFO.androidPackageName}">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
    <uses-permission android:name="android.permission.CHANGE_WIFI_STATE" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission
        android:name="android.permission.NEARBY_WIFI_DEVICES"
        android:usesPermissionFlags="neverForLocation" />

    <application
        android:allowBackup="true"
        android:label="${DEVELOPER_INFO.appName}"
        android:usesCleartextTraffic="true"
        android:theme="@android:style/Theme.Material.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;

    const mainActivityKt = `package ${DEVELOPER_INFO.androidPackageName}

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.core.content.ContextCompat
import ${DEVELOPER_INFO.androidPackageName}.ui.RouterManagerAppRoot
import ${DEVELOPER_INFO.androidPackageName}.ui.RouterViewModel

class MainActivity : ComponentActivity() {
    private val viewModel: RouterViewModel by viewModels()

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) {
        viewModel.loadCurrentNetworkInfo()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        requestWifiPermissions()
        setContent {
            RouterManagerAppRoot(viewModel = viewModel)
        }
    }

    private fun requestWifiPermissions() {
        val needed = mutableListOf<String>()
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.ACCESS_FINE_LOCATION)
            needed.add(Manifest.permission.ACCESS_COARSE_LOCATION)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.NEARBY_WIFI_DEVICES) != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.NEARBY_WIFI_DEVICES)
        }
        if (needed.isNotEmpty()) {
            permissionLauncher.launch(needed.toTypedArray())
        }
    }
}`;

    const settingsGradle = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "RouterManagerUtility"
include(":app")`;

    const pkgPath = DEVELOPER_INFO.androidPackageName.replace(/\./g, '/');

    const zipBlob = buildZipBlob([
      { path: 'VERSION.txt', content: `versionName=${sanitizedVersion}\nversionCode=${versionCode}\npackage=${DEVELOPER_INFO.androidPackageName}\nrequestedPackage=${DEVELOPER_INFO.requestedPackageName}\ndeveloper=${DEVELOPER_INFO.name}\nemail=${DEVELOPER_INFO.email}\nwebsite=${DEVELOPER_INFO.website}\napkFile=${apkFilename}\noutputDir=${outsideDir}\n` },
      { path: 'gradle.properties', content: gradlePropertiesContent },
      { path: 'build.gradle.kts', content: rootGradleContent },
      { path: 'settings.gradle.kts', content: settingsGradle },
      { path: 'build_single_apk.sh', content: buildScriptCode },
      { path: '.github/workflows/build-apk.yml', content: workflowCode },
      { path: 'app/build.gradle.kts', content: gradleContent },
      { path: 'app/proguard-rules.pro', content: '# Keep Kotlin & OkHttp rules\n' },
      { path: 'app/src/main/AndroidManifest.xml', content: manifestXml },
      { path: `app/src/main/java/${pkgPath}/MainActivity.kt`, content: mainActivityKt },
      { path: `app/src/main/java/${pkgPath}/ui/RouterViewModel.kt`, content: viewModelCode },
      { path: `app/src/main/java/${pkgPath}/ui/MainScreen.kt`, content: composeCode },
      { path: `app/src/main/java/${pkgPath}/utils/NetworkUtils.kt`, content: networkCode },
      { path: `app/src/main/java/${pkgPath}/speedtest/SpeedTestManager.kt`, content: speedTestCode },
    ]);

    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RouterManagerUtility-v${sanitizedVersion}-android-project.zip`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1 pb-2">
        <div className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
          Android APK Build & Versioned Release Kit
        </div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
          Single APK Builder & Kotlin Source
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl">
          Package <code className="font-mono text-cyan-300">{DEVELOPER_INFO.androidPackageName}</code> (normalized from <code className="font-mono text-slate-300">{DEVELOPER_INFO.requestedPackageName}</code> because Android package IDs disallow hyphens). Includes Intro Splash, mandatory Privacy Policy gate, and Developer Contact form.
        </p>
      </div>

      <div className="bg-amber-950/30 border border-amber-800/60 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-200 leading-relaxed">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-amber-100">Android Package & Build Note:</strong> Android Gradle rejects hyphens in package identifiers, so <code className="font-mono text-amber-300">{DEVELOPER_INFO.requestedPackageName}</code> is set as <code className="font-mono text-amber-300">{DEVELOPER_INFO.androidPackageName}</code>. Download the complete project ZIP or build directly from <code className="font-mono text-amber-300">android-app/</code> via GitHub Actions or <code className="font-mono text-amber-300">./build_single_apk.sh</code>.
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-cyan-400" />
              <span>Single APK Release Configuration</span>
            </h2>
            <p className="text-xs text-slate-400">
              Universal single APK (ABI splits disabled) exported with version numbering outside the Android root.
            </p>
          </div>

          <button
            onClick={downloadFullAndroidProjectZip}
            className="px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>
              {downloadSuccess
                ? `Downloaded ZIP (v${sanitizedVersion})`
                : `Download Android Project ZIP (v${sanitizedVersion})`}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium block">Version Name</label>
            <input
              type="text"
              value={versionName}
              onChange={(e) => setVersionName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium block">Version Code (Integer)</label>
            <input
              type="number"
              min={1}
              value={versionCode}
              onChange={(e) => setVersionCode(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium block">Output Path Outside Root</label>
            <input
              type="text"
              value={outsideDir}
              onChange={(e) => setOutsideDir(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <FolderOutput className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Target Single APK Output:</span>
          </div>
          <code className="font-mono text-emerald-400 font-semibold break-all">
            {outsideDir}/{apkFilename}
          </code>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-950 border-b border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.entries(codeSnippets).map(([key, item]) => (
              <button
                key={key}
                onClick={() => setActiveCodeFile(key as CodeTabKey)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-colors cursor-pointer ${
                  activeCodeFile === key
                    ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-800/80 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.filename}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={copyCode}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy File'}</span>
            </button>
            <button
              onClick={downloadSnippet}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        <div className="px-5 py-2.5 bg-slate-950/50 border-b border-slate-800/80 text-xs text-slate-400">
          {currentSnippet.desc}
        </div>

        <pre className="p-5 text-xs font-mono text-cyan-200/90 bg-slate-950/90 overflow-x-auto leading-relaxed max-h-[550px]">
          {currentSnippet.code}
        </pre>
      </div>
    </div>
  );
}
