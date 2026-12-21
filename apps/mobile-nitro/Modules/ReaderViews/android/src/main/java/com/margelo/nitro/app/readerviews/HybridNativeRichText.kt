package com.margelo.nitro.app.readerviews

import android.graphics.Typeface
import android.text.Spannable
import android.text.SpannableStringBuilder
import android.text.Spanned
import android.text.style.BackgroundColorSpan
import android.text.style.ForegroundColorSpan
import android.text.style.StrikethroughSpan
import android.text.style.UnderlineSpan
import android.util.TypedValue
import android.view.Gravity
import android.widget.TextView
import androidx.fragment.app.FragmentActivity
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.ActivityAttachment
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.LayoutNode
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.TextLineHeightSpan
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState
import com.margelo.nitro.renderer.textMeasure
import kotlin.math.ceil

/** Setters only record changes. `afterUpdate` rebuilds the text once, after all props of an update are set. */
class HybridNativeRichText
private constructor(
  private val label: RichTextView,
  override val nativeState: ViewState,
) :
  HybridNativeRichTextSpec(), NativeView, ViewOperations by nativeState, ActivityAttachment {
  private var spans: Array<RichTextSpan> = emptyArray()
  private var onLinkPress: Callback<(url: String) -> Unit>? = null
  private var highlight: Highlight? = null
  private var highlightSpan: BackgroundColorSpan? = null
  private var needsUpdate = true
  private var fontAttempts = 0

  private class Highlight(val start: Int, val end: Int, val color: Int)

  init {
    nativeState.bind(this)
    AndroidHost.register(this)
  }

  override var color: Double = 0x000000ff.toDouble()
    set(value) {
      label.setTextColor(ViewState.colorToArgb(value))
      field = value
    }

  override var fontSize: Double = 17.0
    set(value) {
      require(value.isFinite() && value > 0) { "fontSize must be positive and finite." }
      field = value
      needsUpdate = true
    }

  override var lineHeight: Double? = null
    set(value) {
      require(value == null || value.isFinite() && value > 0) { "lineHeight must be positive and finite." }
      field = value
      needsUpdate = true
    }

  override var letterSpacing: Double = 0.0
    set(value) {
      field = value
      needsUpdate = true
    }

  override var font: String? = null
    set(value) {
      field = value
      needsUpdate = true
    }

  override var textAlign: RichTextAlignment = RichTextAlignment.START
    set(value) {
      field = value
      // START follows the paragraph's own direction, so Arabic text starts on the right.
      label.gravity = Gravity.TOP or when (value) {
        RichTextAlignment.START -> Gravity.START
        RichTextAlignment.CENTER -> Gravity.CENTER_HORIZONTAL
        RichTextAlignment.END -> Gravity.END
      }
    }

  override var numberOfLines: Double = 0.0
    set(value) {
      require(value.isFinite() && value >= 0 && value % 1 == 0.0) { "numberOfLines must be a nonnegative integer." }
      field = value
      label.maxLines = if (value == 0.0) Int.MAX_VALUE else value.toInt()
      nativeState.layoutNode.markDirty()
    }

  override var wraps: Boolean
    get() = label.wraps
    set(value) {
      if (label.wraps == value) return
      label.wraps = value
      nativeState.layoutNode.markDirty()
    }

  override var selectable: Boolean = false
    set(value) {
      if (field == value) return
      field = value
      label.setTextIsSelectable(value)
      needsUpdate = true
    }

  override fun setSpans(spans: Array<RichTextSpan>) {
    if (this.spans.contentEquals(spans)) return
    this.spans = spans
    needsUpdate = true
  }

  override fun setHighlight(start: Double, end: Double, color: Double) {
    highlight = if (end <= start) null else Highlight(start.toInt(), end.toInt(), ViewState.colorToArgb(color))
    // A rebuild applies it with the rest.
    if (!needsUpdate) showHighlight()
  }

  override fun setOnLinkPress(callback: Callback<(url: String) -> Unit>?) {
    onLinkPress = callback
  }

  override fun afterUpdate() {
    nativeState.afterUpdate()
    if (!needsUpdate) return
    needsUpdate = false
    show()
    nativeState.layoutNode.markDirty()
  }

  /** The system font size or screen density changed. */
  override fun onActivityAttached(activity: FragmentActivity) {
    show()
    nativeState.layoutNode.markDirty()
  }

  override fun onActivityDetached() {}

  private fun show() {
    var isFontMissing = false
    fun load(name: String): Typeface? = RichTextFonts.load(name).also { if (it == null) isFontMissing = true }

    label.typeface = font?.let(::load) ?: Typeface.DEFAULT
    label.setTextSize(TypedValue.COMPLEX_UNIT_SP, fontSize.toFloat())
    label.letterSpacing = (letterSpacing / fontSize).toFloat()

    val content = SpannableStringBuilder()
    for (span in spans) {
      val start = content.length
      content.append(span.text)
      fun add(style: Any) = content.setSpan(style, start, content.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)

      val typeface = if (span.monospace == true) Typeface.MONOSPACE else span.font?.let(::load)
      val size = span.fontSize?.let(::scaled)
      val offset = scaled(span.baselineOffset ?: 0.0)
      if (typeface != null || size != null || span.slanted == true || offset != 0f) {
        add(RunStyleSpan(typeface, size, span.slanted == true, offset))
      }
      span.color?.let { add(ForegroundColorSpan(ViewState.colorToArgb(it))) }
      span.backgroundColor?.let { add(BackgroundColorSpan(ViewState.colorToArgb(it))) }
      if (span.underline == true) add(UnderlineSpan())
      if (span.strikethrough == true) add(StrikethroughSpan())
      span.link?.let { url -> add(LinkSpan(url) { onLinkPress?.callOnUI(it) }) }
    }
    lineHeight?.let {
      val pixels = ceil(scaled(it)).toInt()
      content.setSpan(TextLineHeightSpan(pixels), 0, content.length, Spanned.SPAN_INCLUSIVE_INCLUSIVE)
    }
    highlightSpan = null
    label.setText(content, TextView.BufferType.SPANNABLE)
    showHighlight()
    if (isFontMissing) retryFonts()
  }

  private fun showHighlight() {
    val content = label.text as? Spannable ?: return
    highlightSpan?.let(content::removeSpan)
    highlightSpan = null
    val range = highlight ?: return
    val end = range.end.coerceAtMost(content.length)
    if (range.start >= end) return
    val span = BackgroundColorSpan(range.color)
    content.setSpan(span, range.start, end, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
    highlightSpan = span
  }

  /** Only in development: a release has every font in its resources. */
  private fun retryFonts() {
    if (fontAttempts++ >= MAX_FONT_ATTEMPTS) return
    label.postDelayed({
      show()
      nativeState.invalidateLayout()
    }, FONT_RETRY_MS)
  }

  private fun scaled(value: Double): Float =
    TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, value.toFloat(), label.resources.displayMetrics)

  companion object : HybridNativeRichTextSpec.Companion {
    private const val FONT_RETRY_MS = 250L
    private const val MAX_FONT_ATTEMPTS = 40

    override fun constructor(): HybridNativeRichText {
      val label = RichTextView(AndroidHost.context)
      val measureText = textMeasure(label)
      val measure = LayoutNode.Measure { width, widthMode, height, heightMode ->
        // Whole lines may be wider than the space there is: the scroll view around them shows the rest.
        val isOpen = !label.wraps && widthMode == LayoutNode.MEASURE_AT_MOST
        measureText.measure(width, if (isOpen) LayoutNode.MEASURE_UNDEFINED else widthMode, height, heightMode)
      }
      return HybridNativeRichText(label, ViewState(label, measure))
    }
  }
}
