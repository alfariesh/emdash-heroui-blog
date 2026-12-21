package com.margelo.nitro.app.readerviews

import android.text.TextPaint
import android.text.style.ClickableSpan
import android.view.View

/** A tappable run. TalkBack lists it as a link; its look comes from the run's other spans. */
internal class LinkSpan(private val url: String, private val open: (String) -> Unit) : ClickableSpan() {
  override fun onClick(widget: View) = open(url)

  override fun updateDrawState(paint: TextPaint) {}
}
