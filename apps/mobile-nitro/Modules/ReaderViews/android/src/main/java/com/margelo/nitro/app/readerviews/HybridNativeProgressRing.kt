package com.margelo.nitro.app.readerviews

import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridNativeProgressRing
private constructor(
  private val ring: ProgressRingView,
  override val nativeState: ViewState,
) :
  HybridNativeProgressRingSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
  }

  override var progress: Double = 0.0
    set(value) {
      require(value.isFinite()) { "progress must be a finite number." }
      field = value.coerceIn(0.0, 1.0)
      ring.progress = field.toFloat()
    }

  override var lineWidth: Double = 2.0
    set(value) {
      require(value.isFinite() && value >= 0) { "lineWidth must be a nonnegative, finite number." }
      field = value
      ring.strokePixels = (value * nativeState.density).toFloat()
    }

  override var color: Double = 0x000000ff.toDouble()
    set(value) {
      field = value
      updateColors()
    }

  override var trackColor: Double = 0.0
    set(value) {
      field = value
      updateColors()
    }

  private fun updateColors() = ring.setColors(ViewState.colorToArgb(color), ViewState.colorToArgb(trackColor))

  companion object : HybridNativeProgressRingSpec.Companion {
    override fun constructor(): HybridNativeProgressRing {
      val ring = ProgressRingView(AndroidHost.context)
      val view = HybridNativeProgressRing(ring, ViewState(ring))
      view.lineWidth = 2.0
      view.updateColors()
      return view
    }
  }
}
