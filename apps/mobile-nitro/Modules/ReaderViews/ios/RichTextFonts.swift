internal import CoreText
internal import UIKit

/// Imported .ttf files, read from the asset catalog the CLI writes them to. Main thread only.
enum RichTextFonts {
  private static var descriptors: [String: CTFontDescriptor] = [:]

  /// Returns nil when the app was built before the font was imported. The text then uses the system font.
  static func load(_ name: String, size: CGFloat) -> UIFont? {
    if let cached = descriptors[name] {
      return CTFontCreateWithFontDescriptor(cached, size, nil) as UIFont
    }
    guard let asset = NSDataAsset(name: name),
      let descriptor = CTFontManagerCreateFontDescriptorFromData(asset.data as CFData)
    else { return nil }
    descriptors[name] = descriptor
    return CTFontCreateWithFontDescriptor(descriptor, size, nil) as UIFont
  }
}
