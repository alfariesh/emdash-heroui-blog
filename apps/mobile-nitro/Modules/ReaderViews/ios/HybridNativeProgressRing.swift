internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

final class HybridNativeProgressRing: HybridNativeProgressRingSpec {
  typealias AllowedChildrenType = Never

  let view = ProgressRingView()
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  private var needsColorUpdate = true

  override init() throws {
    try super.init()
    view.strokeWidth = lineWidth
  }

  var progress: Double = 0 {
    didSet { view.progress = min(max(progress, 0), 1) }
  }

  var lineWidth: Double = 2 {
    didSet { view.strokeWidth = lineWidth }
  }

  var color: Double = 0x0000_00ff { didSet { needsColorUpdate = true } }
  var trackColor: Double = 0 { didSet { needsColorUpdate = true } }

  func afterUpdate() throws {
    guard needsColorUpdate else { return }
    view.setColors(bar: try UIColor(rgba: color), track: try UIColor(rgba: trackColor))
    needsColorUpdate = false
  }
}
