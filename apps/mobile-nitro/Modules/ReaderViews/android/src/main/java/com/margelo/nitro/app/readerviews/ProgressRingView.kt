package com.margelo.nitro.app.readerviews

import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.view.View

internal class ProgressRingView(context: Context) : View(context) {
  private val track = strokePaint()
  private val bar = strokePaint().apply { strokeCap = Paint.Cap.ROUND }

  var progress = 0f
    set(value) {
      if (field == value) return
      field = value
      invalidate()
    }

  var strokePixels = 0f
    set(value) {
      field = value
      track.strokeWidth = value
      bar.strokeWidth = value
      invalidate()
    }

  fun setColors(barColor: Int, trackColor: Int) {
    bar.color = barColor
    track.color = trackColor
    invalidate()
  }

  override fun onDraw(canvas: Canvas) {
    val inset = strokePixels / 2
    val right = width - inset
    val bottom = height - inset
    if (track.alpha > 0) canvas.drawOval(inset, inset, right, bottom, track)
    if (progress > 0) canvas.drawArc(inset, inset, right, bottom, -90f, 360 * progress, false, bar)
  }

  private fun strokePaint() = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE }
}
