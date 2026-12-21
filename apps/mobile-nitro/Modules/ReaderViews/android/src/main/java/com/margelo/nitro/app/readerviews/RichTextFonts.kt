package com.margelo.nitro.app.readerviews

import android.graphics.Typeface
import com.margelo.nitro.renderer.AssetFonts
import com.margelo.nitro.renderer.HybridLabel

/** Imported .ttf files, from the font store that the framework's own labels use. */
internal object RichTextFonts {
  // The store reports late downloads to a label. This one stands in for every rich text.
  private var probe: HybridLabel? = null

  /** Returns null while the dev server is still sending the font. */
  fun load(name: String): Typeface? {
    val label = probe ?: HybridLabel.constructor(null).also { probe = it }
    return AssetFonts.load(name, label)
  }
}
