internal import UIKit

final class ProgressRingView: UIView {
  private let track = CAShapeLayer()
  private let bar = CAShapeLayer()

  override init(frame: CGRect) {
    super.init(frame: frame)
    isUserInteractionEnabled = false
    for ring in [track, bar] {
      ring.fillColor = nil
      layer.addSublayer(ring)
    }
    bar.lineCap = .round
    bar.strokeEnd = 0
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) {
    fatalError("ProgressRingView is only created in code.")
  }

  var progress: CGFloat = 0 {
    didSet { withoutAnimation { updateProgress() } }
  }

  var strokeWidth: CGFloat = 2 {
    didSet {
      track.lineWidth = strokeWidth
      bar.lineWidth = strokeWidth
      setNeedsLayout()
    }
  }

  func setColors(bar barColor: UIColor, track trackColor: UIColor) {
    withoutAnimation {
      bar.strokeColor = barColor.cgColor
      track.strokeColor = trackColor.cgColor
    }
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    let radius = max(0, (min(bounds.width, bounds.height) - strokeWidth) / 2)
    let center = CGPoint(x: bounds.midX, y: bounds.midY)
    let path = UIBezierPath(
      arcCenter: center, radius: radius, startAngle: -.pi / 2, endAngle: 1.5 * .pi, clockwise: true)
    withoutAnimation {
      for ring in [track, bar] {
        ring.frame = bounds
        ring.path = path.cgPath
      }
    }
  }

  private func updateProgress() {
    bar.strokeEnd = progress
    // A round cap would draw a dot at zero.
    bar.isHidden = progress <= 0
  }

  /// Layers animate their changes by default, which would lag behind the scroll that drives the ring.
  private func withoutAnimation(_ change: () -> Void) {
    CATransaction.begin()
    CATransaction.setDisableActions(true)
    change()
    CATransaction.commit()
  }
}
