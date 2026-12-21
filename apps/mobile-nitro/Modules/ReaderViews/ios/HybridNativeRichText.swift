internal import NitroLayout
internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

/// Setters only record changes. `afterUpdate` rebuilds the text once, after all props of an update are set.
final class HybridNativeRichText: HybridNativeRichTextSpec {
  typealias AllowedChildrenType = Never

  let view: RichTextView
  let layoutNode: LayoutNode
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  private var spans: [RichTextSpan] = []
  private var needsUpdate = true
  private var highlight: (range: NSRange, color: UIColor)?
  /// The part of the text that shows the highlight now.
  private var shownHighlight: NSRange?
  /// The text without a highlight, to restore the runs' own backgrounds from.
  private var content = NSAttributedString()

  override init() throws {
    let textView = RichTextView()
    view = textView
    layoutNode = LayoutNode(measure: { width, widthMode, height, heightMode in
      // Whole lines may be wider than the space there is: the scroll view around them shows the rest.
      let isOpen = widthMode == NLMeasureUndefined || (!textView.wraps && widthMode == NLMeasureAtMost)
      let available = CGSize(
        width: isOpen ? CGFloat.greatestFiniteMagnitude : CGFloat(width),
        height: CGFloat.greatestFiniteMagnitude
      )
      let size = textView.sizeThatFits(available)
      var measuredWidth = Float(ceil(size.width))
      var measuredHeight = Float(ceil(size.height))
      if widthMode == NLMeasureExactly {
        measuredWidth = width
      } else if !textView.wraps {
        // Rounding the frame to pixels must not push the last word of the longest line down.
        measuredWidth += 1
      } else if widthMode == NLMeasureAtMost {
        measuredWidth = min(measuredWidth, width)
      }
      if heightMode == NLMeasureExactly {
        measuredHeight = height
      } else if heightMode == NLMeasureAtMost {
        measuredHeight = min(measuredHeight, height)
      }
      return NLSize(width: measuredWidth, height: measuredHeight)
    })
    try super.init()
  }

  func setFrame(frame: Frame) throws {
    view.textContainerInset = layoutNode.contentInsets
    view.bounds.size = CGSize(width: frame.width, height: frame.height)
    view.center = CGPoint(x: frame.x + frame.width / 2, y: frame.y + frame.height / 2)
  }

  var color: Double = 0x0000_00ff { didSet { needsUpdate = true } }
  var fontSize: Double = 17 { didSet { needsUpdate = true } }
  var lineHeight: Double? { didSet { needsUpdate = true } }
  var letterSpacing: Double = 0 { didSet { needsUpdate = true } }
  var font: String? { didSet { needsUpdate = true } }
  var textAlign: RichTextAlignment = .start { didSet { needsUpdate = true } }
  var numberOfLines: Double = 0 { didSet { needsUpdate = true } }
  var wraps: Bool {
    get { view.wraps }
    set {
      view.wraps = newValue
      layoutNode.markDirty()
    }
  }
  var selectable = false { didSet { view.isSelectable = selectable } }

  func setSpans(spans: [RichTextSpan]) throws {
    guard spans != self.spans else { return }
    self.spans = spans
    needsUpdate = true
  }

  func setHighlight(start: Double, end: Double, color: Double) throws {
    if end > start {
      let range = NSRange(location: Int(start), length: Int(end - start))
      highlight = (range, try UIColor(rgba: color))
    } else {
      highlight = nil
    }
    // A rebuild applies it with the rest.
    if !needsUpdate { showHighlight() }
  }

  func setOnLinkPress(callback: (any Callback<(String), Void>)?) throws {
    view.onLink = callback.map { callback in { callback.callAndForget($0) } }
  }

  func afterUpdate() throws {
    guard needsUpdate else { return }
    guard fontSize.isFinite && fontSize > 0 else {
      throw RuntimeError("fontSize must be a positive, finite number.")
    }
    guard let lines = Int(exactly: numberOfLines), lines >= 0 else {
      throw RuntimeError("numberOfLines must be a nonnegative integer.")
    }
    content = try makeContent()
    view.textContainer.maximumNumberOfLines = lines
    view.textContainer.lineBreakMode = lines > 0 ? .byTruncatingTail : .byWordWrapping
    view.show(content)
    shownHighlight = nil
    needsUpdate = false
    showHighlight()
    layoutNode.markDirty()
  }

  private func makeContent() throws -> NSAttributedString {
    let baseFont = resolveFont(font, size: fontSize)
    let baseColor = try UIColor(rgba: color)

    let paragraph = NSMutableParagraphStyle()
    let isRightToLeft = view.effectiveUserInterfaceLayoutDirection == .rightToLeft
    switch textAlign {
    // Natural follows the paragraph's own direction, so Arabic text starts on the right.
    case .start: paragraph.alignment = .natural
    case .center: paragraph.alignment = .center
    case .end: paragraph.alignment = isRightToLeft ? .left : .right
    }
    var centering: CGFloat = 0
    if let lineHeight {
      paragraph.minimumLineHeight = lineHeight
      paragraph.maximumLineHeight = lineHeight
      // TextKit puts the extra space above the glyphs. Android splits it above and below.
      centering = max(0, (CGFloat(lineHeight) - baseFont.lineHeight) / 2)
    }

    let text = NSMutableAttributedString()
    for span in spans {
      let size = span.fontSize ?? fontSize
      let textColor = try span.color.map(UIColor.init(rgba:)) ?? baseColor
      let offset = centering + CGFloat(span.baselineOffset ?? 0)
      var attributes: [NSAttributedString.Key: Any] = [
        .font: runFont(span, base: baseFont, size: size),
        .foregroundColor: textColor,
        .paragraphStyle: paragraph,
        .baselineOffset: offset,
      ]
      if letterSpacing != 0 { attributes[.kern] = letterSpacing }
      if span.slanted == true { attributes[.obliqueness] = 0.2 }
      if let background = span.backgroundColor { attributes[.backgroundColor] = try UIColor(rgba: background) }
      if span.underline == true { attributes[.underlineStyle] = NSUnderlineStyle.single.rawValue }
      if span.strikethrough == true { attributes[.strikethroughStyle] = NSUnderlineStyle.single.rawValue }
      if let link = span.link { attributes[RichTextView.linkKey] = link }
      text.append(NSAttributedString(string: span.text, attributes: attributes))
    }
    return text
  }

  private func runFont(_ span: RichTextSpan, base: UIFont, size: Double) -> UIFont {
    if span.monospace == true { return UIFont.monospacedSystemFont(ofSize: size, weight: .regular) }
    if let name = span.font { return resolveFont(name, size: size) }
    return base.withSize(size)
  }

  private func resolveFont(_ name: String?, size: Double) -> UIFont {
    let loaded = name.flatMap { RichTextFonts.load($0, size: size) }
    return loaded ?? UIFont.systemFont(ofSize: size)
  }

  private func showHighlight() {
    let storage = view.textStorage
    let whole = NSRange(location: 0, length: storage.length)
    storage.beginEditing()
    if let shown = shownHighlight {
      storage.removeAttribute(.backgroundColor, range: shown)
      content.enumerateAttribute(.backgroundColor, in: shown) { value, range, _ in
        if let value { storage.addAttribute(.backgroundColor, value: value, range: range) }
      }
    }
    shownHighlight = nil
    if let highlight, let range = highlight.range.intersection(whole), range.length > 0 {
      storage.addAttribute(.backgroundColor, value: highlight.color, range: range)
      shownHighlight = range
    }
    storage.endEditing()
  }
}
