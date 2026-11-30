package com.ismailtg.router_manager_utility.utils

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
            if (rawSsid.startsWith("\"") && rawSsid.endsWith("\"")) {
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
}
