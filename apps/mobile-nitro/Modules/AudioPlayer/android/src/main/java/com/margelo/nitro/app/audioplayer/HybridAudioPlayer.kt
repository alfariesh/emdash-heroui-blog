package com.margelo.nitro.app.audioplayer

import android.content.ComponentName
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.core.content.ContextCompat
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.ListenableFuture
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost
import java.util.concurrent.ExecutionException

/** Drives the player in [PlaybackService]. Everything here runs on the main thread. */
class HybridAudioPlayer : HybridAudioPlayerSpec() {
  companion object : HybridAudioPlayerSpec.Companion {
    private const val PROGRESS_MS = 100L

    private val handler = Handler(Looper.getMainLooper())
    private var listener: Callback<(status: AudioStatus) -> Unit>? = null
    private var connection: ListenableFuture<MediaController>? = null
    private var controller: MediaController? = null
    private var connectionError: String? = null

    private val playerListener = object : Player.Listener {
      // Runs once after all callbacks of one change.
      override fun onEvents(player: Player, events: Player.Events) = report()
    }

    private val progress = Runnable { report() }

    override fun setStatusListener(listener: Callback<(status: AudioStatus) -> Unit>?) {
      this.listener = listener
    }

    override fun load(source: AudioSource, startMs: Double) {
      val metadata = MediaMetadata.Builder().setTitle(source.title).setArtist(source.artist)
      source.artworkUrl?.let { metadata.setArtworkUri(Uri.parse(it)) }
      val item = MediaItem.Builder()
        .setMediaId(source.url)
        .setRequestMetadata(MediaItem.RequestMetadata.Builder().setMediaUri(Uri.parse(source.url)).build())
        .setMediaMetadata(metadata.build())
        .build()
      withController {
        it.pause()
        it.setMediaItem(item, startMs.toLong())
        it.prepare()
      }
    }

    override fun play() = withController { it.play() }

    override fun pause() = withController { it.pause() }

    override fun seekTo(positionMs: Double) = withController { it.seekTo(positionMs.toLong()) }

    override fun setRate(rate: Double) = withController { it.setPlaybackSpeed(rate.toFloat()) }

    override fun unload() {
      handler.removeCallbacks(progress)
      controller?.run {
        removeListener(playerListener)
        stop()
        clearMediaItems()
      }
      controller = null
      connection?.let(MediaController::releaseFuture)
      connection = null
    }

    /** Connects on first use. Commands sent meanwhile run in order once the service answers. */
    private fun withController(command: (MediaController) -> Unit) {
      controller?.let { return command(it) }
      val pending = connection ?: connect().also { connection = it }
      pending.addListener({
        // unload() or a failure may have replaced the connection.
        if (connection === pending) controller?.let(command)
      }, ContextCompat.getMainExecutor(AndroidHost.context))
    }

    private fun connect(): ListenableFuture<MediaController> {
      connectionError = null
      val context = AndroidHost.context.applicationContext
      val token = SessionToken(context, ComponentName(context, PlaybackService::class.java))
      val future = MediaController.Builder(context, token).buildAsync()
      future.addListener({
        if (connection !== future) return@addListener
        try {
          controller = future.get().also { it.addListener(playerListener) }
        } catch (error: ExecutionException) {
          connection = null
          connectionError = error.cause?.message ?: "The audio service did not start."
          report()
        }
      }, ContextCompat.getMainExecutor(context))
      return future
    }

    private fun report() {
      handler.removeCallbacks(progress)
      val player = controller
      val status = if (player == null) {
        AudioStatus(false, false, false, false, 0.0, 0.0, connectionError)
      } else {
        AudioStatus(
          isLoaded = player.playbackState == Player.STATE_READY || player.playbackState == Player.STATE_ENDED,
          isPlaying = player.isPlaying,
          wantsToPlay = player.playWhenReady && player.playbackState != Player.STATE_ENDED,
          hasEnded = player.playbackState == Player.STATE_ENDED,
          positionMs = player.currentPosition.toDouble(),
          durationMs = player.duration.takeIf { it != C.TIME_UNSET }?.toDouble() ?: 0.0,
          error = player.playerError?.let(PlaybackException::getErrorCodeName),
        )
      }
      if (player?.isPlaying == true) handler.postDelayed(progress, PROGRESS_MS)
      listener?.callOnUI(status)
    }
  }
}
