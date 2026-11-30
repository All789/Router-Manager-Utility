package com.ismailtg.router_manager_utility.ui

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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ismailtg.router_manager_utility.speedtest.SpeedTestManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun RouterManagerAppRoot(viewModel: RouterViewModel) {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("router_manager_prefs", Context.MODE_PRIVATE) }

    var introFinished by remember { mutableStateOf(false) }
    var privacyAccepted by remember { mutableStateOf(prefs.getBoolean("privacy_accepted_v1", false)) }
    var privacyDeclined by remember { mutableStateOf(false) }

    // 1. Intro Screen ("Developer by Ismail Nurul Islam")
    if (!introFinished) {
        LaunchedEffect(Unit) {
            delay(2200)
            introFinished = true
        }
        IntroSplashScreen(onContinue = { introFinished = true })
        return
    }

    // 2. Mandatory Privacy Policy Gate (blocks access unless accepted)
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

    // 3. Main Application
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
            Text(text = "Router Manager Utility", fontSize = 26.sp, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(8.dp))
            Text(text = "v1.0.0 · com.ismailtg.Router-Manager-Utility", fontSize = 12.sp)
            Spacer(modifier = Modifier.height(24.dp))
            Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(20.dp).fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(text = "Developer by", fontSize = 12.sp)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Ismail Nurul Islam",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(text = "Bangladesh · ismailtgdeveloper.blogspot.com", fontSize = 12.sp)
                }
            }
            Spacer(modifier = Modifier.height(20.dp))
            OutlinedButton(onClick = onContinue) {
                Text("Continue")
            }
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
                Text(
                    text = "You must accept the Privacy Policy to enter Router Manager Utility. Access is blocked until accepted.",
                    textAlign = TextAlign.Start
                )
                Button(onClick = onReviewAgain, modifier = Modifier.fillMaxWidth()) {
                    Text("Review & Accept Privacy Policy")
                }
            } else {
                Text(text = "Privacy Policy", fontSize = 22.sp, fontWeight = FontWeight.Bold)
                Text(text = "Please read and accept the Privacy Policy before opening the app.")
                Card(shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                    Text(
                        text = """
                            Router Manager Utility (com.ismailtg.router_manager_utility)
                            Developer: Ismail Nurul Islam, Bangladesh
                            Email: ranahossain82@gmail.com
                            Website: https://ismailtgdeveloper.blogspot.com

                            1. We do not collect or upload personal information.
                            2. Location permission is required by Android solely to read the active Wi-Fi SSID. GPS coordinates are never tracked.
                            3. Router passwords and notes are saved locally on your device only.
                        """.trimIndent(),
                        modifier = Modifier.padding(16.dp),
                        fontSize = 13.sp
                    )
                }

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = checked, onCheckedChange = { checked = it })
                    Text(text = "I have read and accept the Privacy Policy", fontSize = 13.sp)
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    OutlinedButton(onClick = onDecline, modifier = Modifier.weight(1f)) {
                        Text("Decline")
                    }
                    Button(enabled = checked, onClick = onAccept, modifier = Modifier.weight(1f)) {
                        Text("Accept & Enter")
                    }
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
    var routerNotes by remember { mutableStateOf(prefs.getString("notes", "User: admin\nPass: admin\nSteps: Open 192.168.1.1 -> Wireless Settings") ?: "") }

    var contactName by remember { mutableStateOf("") }
    var contactSubject by remember { mutableStateOf("Router Manager Utility Inquiry") }
    var contactMessage by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text(text = "CURRENT GATEWAY IP · v1.0.0", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                Text(
                    text = state.gatewayIp,
                    fontSize = 28.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(vertical = 4.dp)
                )
                Text(text = "Connected Network: ${state.ssid}", fontSize = 14.sp)
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = { viewModel.openRouterAdmin(context, state.gatewayIp) },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(text = "Open Router Admin Page (${state.gatewayIp})")
                }
            }
        }

        Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(text = "SPEED TEST", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                Text(text = "Ping: $pingMs ms  |  Download: ${"%.1f".format(downloadMbps)} Mbps  |  Upload: ${"%.1f".format(uploadMbps)} Mbps")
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
                ) {
                    Text(text = if (testing) "Testing..." else "Run Speed Test")
                }
            }
        }

        Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(text = "ROUTER CREDENTIALS & LOGIN STEPS", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                OutlinedTextField(
                    value = routerNotes,
                    onValueChange = {
                        routerNotes = it
                        prefs.edit().putString("notes", it).apply()
                    },
                    modifier = Modifier.fillMaxWidth().height(110.dp),
                    label = { Text("Username, Password & Login Steps") }
                )
            }
        }

        // Contact Developer Card & Form
        Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(text = "CONTACT DEVELOPER", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                Text(text = "Developer: Ismail Nurul Islam · Bangladesh", fontWeight = FontWeight.SemiBold)
                Text(text = "Email: ranahossain82@gmail.com", fontSize = 13.sp)
                Text(text = "Website: https://ismailtgdeveloper.blogspot.com", fontSize = 13.sp)

                OutlinedButton(
                    onClick = { viewModel.openExternalUrl(context, "https://ismailtgdeveloper.blogspot.com") },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Visit Developer Website")
                }

                OutlinedTextField(
                    value = contactName,
                    onValueChange = { contactName = it },
                    modifier = Modifier.fillMaxWidth(),
                    label = { Text("Your Name") }
                )
                OutlinedTextField(
                    value = contactSubject,
                    onValueChange = { contactSubject = it },
                    modifier = Modifier.fillMaxWidth(),
                    label = { Text("Subject") }
                )
                OutlinedTextField(
                    value = contactMessage,
                    onValueChange = { contactMessage = it },
                    modifier = Modifier.fillMaxWidth().height(100.dp),
                    label = { Text("Message") }
                )
                Button(
                    enabled = contactMessage.isNotBlank(),
                    onClick = { viewModel.sendSupportEmail(context, contactName, contactSubject, contactMessage) },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Send Email to ranahossain82@gmail.com")
                }
            }
        }
    }
}
