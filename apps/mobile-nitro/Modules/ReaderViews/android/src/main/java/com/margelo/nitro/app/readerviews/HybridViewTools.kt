package com.margelo.nitro.app.readerviews

import android.view.View
import android.view.ViewGroup
import android.widget.ScrollView
import androidx.core.view.ViewCompat
import androidx.recyclerview.widget.RecyclerView
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.HybridViewSpec
import com.margelo.nitro.renderer.ViewState
import kotlin.math.roundToInt

class HybridViewTools : HybridViewToolsSpec() {
  companion object : HybridViewToolsSpec.Companion {
    override fun setAccessibility(
      view: HybridViewSpec,
      options: AccessibilityOptions,
      onActivate: Callback<() -> Unit>?,
      onAction: Callback<() -> Unit>?,
    ) {
      val target = ViewState.of(view).view
      target.importantForAccessibility = when {
        options.hidden == true -> View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
        options.label != null || options.role != null -> View.IMPORTANT_FOR_ACCESSIBILITY_YES
        else -> View.IMPORTANT_FOR_ACCESSIBILITY_AUTO
      }
      target.contentDescription = options.label
      ViewCompat.setScreenReaderFocusable(target, options.label != null)
      val delegate = ViewAccessibility(options, onActivate?.let { { it.callOnUI() } }, onAction?.let { { it.callOnUI() } })
      ViewCompat.setAccessibilityDelegate(target, delegate)
    }

    @Suppress("DEPRECATION") // The replacement, live regions, needs a view that shows the message.
    override fun announce(message: String) {
      AndroidHost.activity.window.decorView.announceForAccessibility(message)
    }

    override fun scrollTo(view: HybridViewSpec, offset: Double, animated: Boolean) {
      val state = ViewState.of(view)
      val pixels = (offset * state.density).roundToInt()
      when (val scroller = findScroller(state.view)) {
        is ScrollView -> if (animated) scroller.smoothScrollTo(0, pixels) else scroller.scrollTo(0, pixels)
        is RecyclerView -> {
          require(pixels == 0) { "Lists can only scroll to the top." }
          if (animated) scroller.smoothScrollToPosition(0) else scroller.scrollToPosition(0)
        }
      }
    }

    /** Breadth first, so a horizontal rail inside a list is not mistaken for the list. */
    private fun findScroller(root: View): View? {
      val queue = ArrayDeque(listOf(root))
      while (queue.isNotEmpty()) {
        val view = queue.removeFirst()
        if (view is ScrollView || view is RecyclerView && view.layoutManager?.canScrollVertically() == true) return view
        if (view is ViewGroup) for (index in 0 until view.childCount) queue.add(view.getChildAt(index))
      }
      return null
    }
  }
}
