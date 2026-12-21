package com.margelo.nitro.app.readerviews

import android.annotation.SuppressLint
import android.content.Context
import android.text.Spanned
import android.text.TextUtils
import android.view.Gravity
import android.view.MotionEvent
import android.view.ViewConfiguration
import android.widget.TextView
import kotlin.math.abs

/** Opens a link only when the tap lands on its text, and leaves every other touch to the text or its parents. */
internal class RichTextView(context: Context) : TextView(context) {
  private val touchSlop = ViewConfiguration.get(context).scaledTouchSlop
  private var pressedLink: LinkSpan? = null
  private var downX = 0f
  private var downY = 0f

  /** False breaks lines only where the text does. */
  var wraps = true
    set(value) {
      field = value
      setHorizontallyScrolling(!value)
    }

  init {
    includeFontPadding = false
    ellipsize = TextUtils.TruncateAt.END
    textAlignment = TEXT_ALIGNMENT_GRAVITY
    gravity = Gravity.START or Gravity.TOP
  }

  @SuppressLint("ClickableViewAccessibility") // LinkSpan is a ClickableSpan, which TalkBack activates itself.
  override fun onTouchEvent(event: MotionEvent): Boolean {
    if (event.actionMasked == MotionEvent.ACTION_DOWN) {
      pressedLink = linkAt(event.x, event.y)
      downX = event.x
      downY = event.y
    }
    val handled = super.onTouchEvent(event)
    val link = pressedLink ?: return handled
    when (event.actionMasked) {
      MotionEvent.ACTION_MOVE -> {
        if (abs(event.x - downX) > touchSlop || abs(event.y - downY) > touchSlop) pressedLink = null
      }
      MotionEvent.ACTION_CANCEL -> pressedLink = null
      MotionEvent.ACTION_UP -> {
        pressedLink = null
        // A long press selects the link's text instead.
        if (event.eventTime - event.downTime < ViewConfiguration.getLongPressTimeout()) link.onClick(this)
      }
    }
    return true
  }

  private fun linkAt(x: Float, y: Float): LinkSpan? {
    val content = text as? Spanned ?: return null
    val textLayout = layout ?: return null
    val top = y - totalPaddingTop
    val left = x - totalPaddingLeft
    if (top < 0 || top > textLayout.height) return null
    val line = textLayout.getLineForVertical(top.toInt())
    if (left < textLayout.getLineLeft(line) || left > textLayout.getLineRight(line)) return null
    val offset = textLayout.getOffsetForHorizontal(line, left)
    return content.getSpans(offset, offset, LinkSpan::class.java).firstOrNull()
  }
}
