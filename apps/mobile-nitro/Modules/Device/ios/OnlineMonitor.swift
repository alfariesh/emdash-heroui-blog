internal import Foundation
internal import Network

/// Follows whether the device has a network. Main thread only.
final class OnlineMonitor {
  static let shared = OnlineMonitor()

  /// True until the system's first answer, so a start with a network never flashes an offline state.
  private(set) var isOnline = true

  private let monitor = NWPathMonitor()
  private var listeners: [UUID: (Bool) -> Void] = [:]

  private init() {
    monitor.pathUpdateHandler = { [weak self] path in
      guard let self else { return }
      let next = path.status == .satisfied
      guard next != self.isOnline else { return }
      self.isOnline = next
      for listener in self.listeners.values { listener(next) }
    }
    monitor.start(queue: .main)
  }

  func add(_ listener: @escaping (Bool) -> Void) -> UUID {
    let id = UUID()
    listeners[id] = listener
    return id
  }

  func remove(_ id: UUID) {
    listeners[id] = nil
  }
}
