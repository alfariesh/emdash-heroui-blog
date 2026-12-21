package com.margelo.nitro.app.readerviews

import android.graphics.Typeface
import android.text.TextPaint
import android.text.style.MetricAffectingSpan

/** Everything about a run that changes its size: typeface, text size, slant and baseline. */
internal class RunStyleSpan(
  private val typeface: Typeface?,
  private val textSize: Float?,
  private val slanted: Boolean,
  private val baselineOffset: Float,
) : MetricAffectingSpan() {
  override fun updateDrawState(paint: TextPaint) = apply(paint)

  override fun updateMeasureState(paint: TextPaint) = apply(paint)

  private fun apply(paint: TextPaint) {
    if (typeface != null) paint.typeface = typeface
    if (textSize != null) paint.textSize = textSize
    if (slanted) paint.textSkewX = SLANT
    if (baselineOffset != 0f) paint.baselineShift -= baselineOffset.toInt()
  }

  private companion object {
    /** The skew Android itself uses for fonts without an italic. */
    const val SLANT = -0.25f
  }
}
