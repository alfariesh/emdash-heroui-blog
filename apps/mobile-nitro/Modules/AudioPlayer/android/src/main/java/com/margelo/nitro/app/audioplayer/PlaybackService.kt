package com.margelo.nitro.app.audioplayer

import android.app.PendingIntent
import androidx.annotation.OptIn
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.CommandButton
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture

/**
 * Owns the player, so narration keeps playing when the app is in the background. Media3 shows the
 * notification and lock screen controls. HybridAudioPlayer drives it through a MediaController.
 * The app's manifest declares this service.
 */
@OptIn(UnstableApi::class)
class PlaybackService : MediaSessionService(), MediaSession.Callback {
  private var session: MediaSession? = null

  override fun onCreate() {
    super.onCreate()
    val speech = AudioAttributes.Builder()
      .setUsage(C.USAGE_MEDIA)
      .setContentType(C.AUDIO_CONTENT_TYPE_SPEECH)
      .build()
    val player = ExoPlayer.Builder(this)
      .setAudioAttributes(speech, /* handleAudioFocus= */ true)
      .setHandleAudioBecomingNoisy(true)
      .setWakeMode(C.WAKE_MODE_NETWORK)
      .setSeekBackIncrementMs(SKIP_MS)
      .setSeekForwardIncrementMs(SKIP_MS)
      .build()
    val builder = MediaSession.Builder(this, player)
      .setCallback(this)
      .setMediaButtonPreferences(
        listOf(
          skipButton(CommandButton.ICON_SKIP_BACK_10, Player.COMMAND_SEEK_BACK, "Back 10 seconds"),
          skipButton(CommandButton.ICON_SKIP_FORWARD_10, Player.COMMAND_SEEK_FORWARD, "Forward 10 seconds"),
        ),
      )
    packageManager.getLaunchIntentForPackage(packageName)?.let { launch ->
      builder.setSessionActivity(PendingIntent.getActivity(this, 0, launch, PendingIntent.FLAG_IMMUTABLE))
    }
    session = builder.build()
  }

  override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? = session

  override fun onDestroy() {
    session?.run {
      player.release()
      release()
    }
    session = null
    super.onDestroy()
  }

  /** The service is exported for the system's media controls. Other apps cannot use it. */
  override fun onConnect(
    session: MediaSession,
    controller: MediaSession.ControllerInfo,
  ): MediaSession.ConnectionResult {
    val isAllowed = controller.packageName == packageName || controller.isTrusted
    return if (isAllowed) super.onConnect(session, controller) else MediaSession.ConnectionResult.reject()
  }

  /** Controllers send items without their URI, so it travels in the request metadata. */
  override fun onAddMediaItems(
    mediaSession: MediaSession,
    controller: MediaSession.ControllerInfo,
    mediaItems: MutableList<MediaItem>,
  ): ListenableFuture<MutableList<MediaItem>> {
    val playable = mediaItems.map { it.buildUpon().setUri(it.requestMetadata.mediaUri).build() }
    return Futures.immediateFuture(playable.toMutableList())
  }

  private fun skipButton(icon: Int, command: Int, name: String): CommandButton =
    CommandButton.Builder(icon).setPlayerCommand(command).setDisplayName(name).build()

  private companion object {
    const val SKIP_MS = 10_000L
  }
}
