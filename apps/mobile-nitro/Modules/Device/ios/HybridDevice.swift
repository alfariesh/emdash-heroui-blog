internal import Foundation
internal import NitroModules
internal import SafariServices
internal import UIKit

final class HybridDevice: HybridDeviceSpec {
  static var appVersion: String {
    Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
  }

  static var prefersReducedMotion: Bool { UIAccessibility.isReduceMotionEnabled }

  static var isOnline: Bool { OnlineMonitor.shared.isOnline }

  static func addOnlineListener(listener: any Callback<(Bool), Void>) throws -> any Callback<(), Void> {
    let id = OnlineMonitor.shared.add { listener.callAndForget($0) }
    return .native {
      OnlineMonitor.shared.remove(id)
    }
  }

  static func haptic(style: HapticStyle) throws {
    switch style {
    case .light: UIImpactFeedbackGenerator(style: .light).impactOccurred()
    case .medium: UIImpactFeedbackGenerator(style: .medium).impactOccurred()
    case .selection: UISelectionFeedbackGenerator().selectionChanged()
    }
  }

  static func share(content: ShareContent) throws {
    guard let url = URL(string: content.url) else {
      throw RuntimeError("\(content.url) is not a valid URL.")
    }
    let presenter = try topViewController()
    let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
    // iPad shows the sheet as a popover, which needs an anchor.
    if let popover = sheet.popoverPresentationController, let root = presenter.view {
      popover.sourceView = root
      popover.sourceRect = CGRect(x: root.bounds.midX, y: root.bounds.midY, width: 0, height: 0)
      popover.permittedArrowDirections = []
    }
    presenter.present(sheet, animated: true)
  }

  static func openBrowser(url: String) throws {
    guard let target = URL(string: url), target.scheme == "https" || target.scheme == "http" else {
      throw RuntimeError("Only web pages open in the browser.")
    }
    let browser = SFSafariViewController(url: target)
    try topViewController().present(browser, animated: true)
  }

  private static func topViewController() throws -> UIViewController {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    let scene = scenes.first { $0.activationState == .foregroundActive } ?? scenes.first
    guard var top = scene?.keyWindow?.rootViewController else {
      throw RuntimeError("The app has no window to present from.")
    }
    while let presented = top.presentedViewController, !presented.isBeingDismissed { top = presented }
    return top
  }
}
