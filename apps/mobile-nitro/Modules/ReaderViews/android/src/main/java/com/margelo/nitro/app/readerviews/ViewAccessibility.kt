package com.margelo.nitro.app.readerviews

import android.os.Bundle
import android.view.View
import androidx.core.view.AccessibilityDelegateCompat
import androidx.core.view.accessibility.AccessibilityNodeInfoCompat
import androidx.core.view.accessibility.AccessibilityNodeInfoCompat.AccessibilityActionCompat

/** Describes one view to TalkBack and performs its actions. */
internal class ViewAccessibility(
  private val options: AccessibilityOptions,
  private val onActivate: (() -> Unit)?,
  private val onAction: (() -> Unit)?,
) : AccessibilityDelegateCompat() {
  override fun onInitializeAccessibilityNodeInfo(host: View, info: AccessibilityNodeInfoCompat) {
    super.onInitializeAccessibilityNodeInfo(host, info)
    val role = options.role ?: AccessibilityRole.NONE
    className(role)?.let { info.className = it }
    if (role == AccessibilityRole.LINK) info.roleDescription = "Link"
    if (role == AccessibilityRole.TAB) info.roleDescription = "Tab"
    info.isHeading = role == AccessibilityRole.HEADER
    if (role == AccessibilityRole.SWITCH) {
      info.isCheckable = true
      info.isChecked = options.selected == true
    } else {
      info.isSelected = options.selected == true
    }
    info.isEnabled = options.disabled != true
    info.stateDescription = options.value
    if (onActivate != null && options.disabled != true) {
      info.isClickable = true
      // TalkBack reads a click label as "Double-tap to …".
      info.addAction(AccessibilityActionCompat(AccessibilityNodeInfoCompat.ACTION_CLICK, options.hint))
    }
    if (onAction != null && options.actionLabel != null) {
      info.addAction(AccessibilityActionCompat(CUSTOM_ACTION, options.actionLabel))
    }
  }

  override fun performAccessibilityAction(host: View, action: Int, args: Bundle?): Boolean {
    val callback = when (action) {
      AccessibilityNodeInfoCompat.ACTION_CLICK -> if (options.disabled == true) null else onActivate
      CUSTOM_ACTION -> onAction
      else -> null
    } ?: return super.performAccessibilityAction(host, action, args)
    callback()
    return true
  }

  private fun className(role: AccessibilityRole): String? = when (role) {
    AccessibilityRole.BUTTON -> "android.widget.Button"
    AccessibilityRole.IMAGE -> "android.widget.ImageView"
    AccessibilityRole.SWITCH -> "android.widget.Switch"
    AccessibilityRole.SEARCH -> "android.widget.EditText"
    AccessibilityRole.ADJUSTABLE -> "android.widget.SeekBar"
    else -> null
  }

  private companion object {
    /** Custom action ids only have to stay clear of the system's, which are single low bits. */
    const val CUSTOM_ACTION = 0x02000001
  }
}
