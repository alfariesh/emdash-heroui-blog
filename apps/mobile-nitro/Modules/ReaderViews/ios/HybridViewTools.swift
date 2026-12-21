internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

final class HybridViewTools: HybridViewToolsSpec {
  static func setAccessibility(
    view: any HybridViewSpec, options: AccessibilityOptions, onActivate: (any Callback<(), Void>)?,
    onAction: (any Callback<(), Void>)?
  ) throws {
    let target: UIView = view.view
    // A label replaces the texts inside, so the view becomes one element.
    if options.label != nil { target.isAccessibilityElement = true }
    target.accessibilityElementsHidden = options.hidden == true
    target.accessibilityLabel = options.label
    target.accessibilityHint = options.hint
    target.accessibilityValue = options.value
    target.accessibilityTraits = traits(options, isStaticText: target is UILabel || target is UITextView)
    if let name = options.actionLabel, let onAction {
      let action = UIAccessibilityCustomAction(name: name) { _ in
        onAction.callAndForget()
        return true
      }
      target.accessibilityCustomActions = [action]
    } else {
      target.accessibilityCustomActions = nil
    }
    // Before iOS 17, VoiceOver taps the middle of the element, which reaches the view's tap gesture.
    if #available(iOS 17.0, *) {
      if let onActivate, options.disabled != true {
        target.accessibilityActivateBlock = {
          onActivate.callAndForget()
          return true
        }
      } else {
        target.accessibilityActivateBlock = nil
      }
    }
  }

  static func announce(message: String) throws {
    UIAccessibility.post(notification: .announcement, argument: message)
  }

  static func scrollTo(view: any HybridViewSpec, offset: Double, animated: Bool) throws {
    let root: UIView = view.view
    guard let scroller = findScroller(root) else { return }
    let insets = scroller.adjustedContentInset
    let top = -insets.top
    let bottom = max(top, scroller.contentSize.height - scroller.bounds.height + insets.bottom)
    let target = min(max(offset + top, top), bottom)
    scroller.setContentOffset(CGPoint(x: scroller.contentOffset.x, y: target), animated: animated)
  }

  /// Breadth first, so a horizontal rail inside a list is not mistaken for the list.
  private static func findScroller(_ root: UIView) -> UIScrollView? {
    var queue = [root]
    while !queue.isEmpty {
      let next = queue.removeFirst()
      if let scroller = next as? UIScrollView, !(scroller is UITextView),
        scroller.contentSize.width <= scroller.bounds.width + 1
      {
        return scroller
      }
      queue.append(contentsOf: next.subviews)
    }
    return nil
  }

  private static func traits(_ options: AccessibilityOptions, isStaticText: Bool) -> UIAccessibilityTraits {
    var traits: UIAccessibilityTraits = isStaticText ? .staticText : []
    switch options.role {
    case .button, .tab, .switch: traits.insert(.button)
    case .link: traits.insert(.link)
    case .header: traits.insert(.header)
    case .image: traits.insert(.image)
    case .search: traits.insert(.searchField)
    case .adjustable: traits.insert(.adjustable)
    case .some(.none), nil: break
    }
    if options.selected == true { traits.insert(.selected) }
    if options.disabled == true { traits.insert(.notEnabled) }
    return traits
  }
}
