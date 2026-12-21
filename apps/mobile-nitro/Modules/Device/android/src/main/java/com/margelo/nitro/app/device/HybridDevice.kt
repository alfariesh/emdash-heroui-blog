package com.margelo.nitro.app.device

import android.animation.ValueAnimator
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.HapticFeedbackConstants
import androidx.browser.customtabs.CustomTabsIntent
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost

class HybridDevice : HybridDeviceSpec() {
  companion object : HybridDeviceSpec.Companion {
    private val connectivity: ConnectivityManager
      get() = AndroidHost.context.applicationContext.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager

    override val appVersion: String
      get() {
        val context = AndroidHost.context
        return context.packageManager.getPackageInfo(context.packageName, 0).versionName.orEmpty()
      }

    // "Remove animations" sets the animator scale to 0.
    override val prefersReducedMotion: Boolean
      get() = !ValueAnimator.areAnimatorsEnabled()

    override val isOnline: Boolean
      get() {
        val manager = connectivity
        val capabilities = manager.getNetworkCapabilities(manager.activeNetwork) ?: return false
        return capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
      }

    override fun addOnlineListener(listener: Callback<(online: Boolean) -> Unit>): Callback<() -> Unit> {
      val manager = connectivity
      var online = isOnline
      val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) = report(true)

        override fun onLost(network: Network) = report(false)

        private fun report(next: Boolean) {
          if (next == online) return
          online = next
          listener.callOnUI(next)
        }
      }
      manager.registerDefaultNetworkCallback(callback, Handler(Looper.getMainLooper()))
      var isRegistered = true
      return Callback.native {
        if (isRegistered) manager.unregisterNetworkCallback(callback)
        isRegistered = false
      }
    }

    override fun haptic(style: HapticStyle) {
      val effect = when (style) {
        HapticStyle.LIGHT -> HapticFeedbackConstants.CONTEXT_CLICK
        HapticStyle.MEDIUM ->
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) HapticFeedbackConstants.CONFIRM
          else HapticFeedbackConstants.LONG_PRESS
        HapticStyle.SELECTION -> HapticFeedbackConstants.CLOCK_TICK
      }
      AndroidHost.activity.window.decorView.performHapticFeedback(effect)
    }

    override fun share(content: ShareContent) {
      val intent = Intent(Intent.ACTION_SEND)
        .setType("text/plain")
        .putExtra(Intent.EXTRA_TEXT, content.url)
        .putExtra(Intent.EXTRA_SUBJECT, content.title)
        .putExtra(Intent.EXTRA_TITLE, content.title)
      AndroidHost.activity.startActivity(Intent.createChooser(intent, null))
    }

    override fun openBrowser(url: String) {
      val uri = Uri.parse(url)
      require(uri.scheme == "https" || uri.scheme == "http") { "Only web pages open in the browser." }
      CustomTabsIntent.Builder().setShowTitle(true).build().launchUrl(AndroidHost.activity, uri)
    }
  }
}
