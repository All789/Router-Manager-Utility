package com.ismailtg.router_manager_utility.speedtest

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
                        val currentMbps = (totalBytes * 8) / (elapsedSec * 1_000_000)
                        onProgress(currentMbps)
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
}
