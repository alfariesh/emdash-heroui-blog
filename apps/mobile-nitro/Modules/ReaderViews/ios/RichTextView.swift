internal import UIKit

/// A text view that shows styled text and opens its links, whether or not the text can be selected.
final class RichTextView: UITextView {
  /// Marks a run as a link. UIKit's own `.link` attribute only reacts while the text is selectable.
  static let linkKey = NSAttributedString.Key("ReaderViewsLink")

  var onLink: ((String) -> Void)?

  /// False breaks lines only where the text does, by measuring the view as wide as its longest line.
  var wraps = true

  /// The links as actions, so VoiceOver can open them from the paragraph.
  private var linkActions: [UIAccessibilityCustomAction] = []

  init() {
    // TextKit 1: linkAt(_:) and the highlight work on its layout manager.
    let storage = NSTextStorage()
    let layout = NSLayoutManager()
    let container = NSTextContainer(size: .zero)
    container.lineFragmentPadding = 0
    container.widthTracksTextView = true
    layout.addTextContainer(container)
    storage.addLayoutManager(layout)
    super.init(frame: .zero, textContainer: container)

    backgroundColor = .clear
    isEditable = false
    isSelectable = false
    isScrollEnabled = false
    textContainerInset = .zero
    contentInsetAdjustmentBehavior = .never
    addGestureRecognizer(linkTap)
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) {
    fatalError("RichTextView is only created in code.")
  }

  private lazy var linkTap = UITapGestureRecognizer(target: self, action: #selector(openLink))

  @objc private func openLink(_ recognizer: UITapGestureRecognizer) {
    let point = recognizer.location(in: self)
    if let link = link(at: point) { onLink?(link) }
  }

  override func gestureRecognizerShouldBegin(_ recognizer: UIGestureRecognizer) -> Bool {
    if recognizer === linkTap { return link(at: recognizer.location(in: self)) != nil }
    return super.gestureRecognizerShouldBegin(recognizer)
  }

  override var accessibilityCustomActions: [UIAccessibilityCustomAction]? {
    get { (super.accessibilityCustomActions ?? []) + linkActions }
    set { super.accessibilityCustomActions = newValue }
  }

  func show(_ content: NSAttributedString) {
    attributedText = content
    linkActions = []
    let whole = NSRange(location: 0, length: content.length)
    content.enumerateAttribute(Self.linkKey, in: whole) { value, range, _ in
      guard let link = value as? String else { return }
      let title = (content.string as NSString).substring(with: range)
      linkActions.append(
        UIAccessibilityCustomAction(name: "Open link: \(title)") { [weak self] _ in
          self?.onLink?(link)
          return true
        })
    }
  }

  private func link(at point: CGPoint) -> String? {
    guard textStorage.length > 0 else { return nil }
    let position = CGPoint(x: point.x - textContainerInset.left, y: point.y - textContainerInset.top)
    let glyph = layoutManager.glyphIndex(for: position, in: textContainer)
    // glyphIndex returns the nearest glyph, also for a tap beside the text.
    let bounds = layoutManager.boundingRect(forGlyphRange: NSRange(location: glyph, length: 1), in: textContainer)
    guard bounds.contains(position) else { return nil }
    let character = layoutManager.characterIndexForGlyph(at: glyph)
    return textStorage.attribute(Self.linkKey, at: character, effectiveRange: nil) as? String
  }
}
