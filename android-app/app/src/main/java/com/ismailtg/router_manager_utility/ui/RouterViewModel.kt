package com.ismailtg.router_manager_utility.ui

import android.app.Application
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.ismailtg.router_manager_utility.utils.NetworkUtils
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
            Toast.makeText(context, "Cannot open link: ${e.message}", Toast.LENGTH_SHORT).show()
        }
    }

    fun sendSupportEmail(context: Context, name: String, subject: String, body: String) {
        try {
            val intent = Intent(Intent.ACTION_SENDTO).apply {
                data = Uri.parse("mailto:ranahossain82@gmail.com")
                putExtra(Intent.EXTRA_SUBJECT, subject)
                putExtra(Intent.EXTRA_TEXT, "From: $name\n\n$body")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            context.startActivity(intent)
        } catch (e: Exception) {
            Toast.makeText(context, "No email app found", Toast.LENGTH_SHORT).show()
        }
    }
}
