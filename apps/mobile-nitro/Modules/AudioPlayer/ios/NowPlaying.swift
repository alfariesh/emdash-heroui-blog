internal import Foundation
internal import MediaPlayer
internal import UIKit

/// The lock screen and Control Center: title, artwork, progress and buttons. Main thread only.
final class NowPlaying {
  private static let skipSeconds: Double = 10

  private struct Shown {
    let elapsed: Double
    let duration: Double
    let rate: Double
    let date: Date
  }

  private var info: [String: Any] = [:]
  private var shown: Shown?
  private var artworkTask: URLSessionDataTask?
  private var commandTargets: [(command: MPRemoteCommand, target: Any)] = []

  func start(_ source: AudioSource, commands playback: Playback) {
    info = [
      MPMediaItemPropertyTitle: source.title,
      MPMediaItemPropertyArtist: source.artist,
      MPNowPlayingInfoPropertyMediaType: MPNowPlayingInfoMediaType.audio.rawValue,
    ]
    addCommands(for: playback)
    loadArtwork(source.artworkUrl)
  }

  func update(_ status: AudioStatus, rate: Double) {
    let elapsed = status.positionMs / 1000
    let duration = status.durationMs / 1000
    let currentRate = status.isPlaying ? rate : 0
    // The system counts on from the last entry, so it needs one per change instead of one per tick.
    if let shown {
      let expected = shown.elapsed + Date().timeIntervalSince(shown.date) * shown.rate
      let isCurrent = shown.rate == currentRate && shown.duration == duration && abs(expected - elapsed) < 1
      if isCurrent { return }
    }
    shown = Shown(elapsed: elapsed, duration: duration, rate: currentRate, date: Date())
    info[MPMediaItemPropertyPlaybackDuration] = duration
    info[MPNowPlayingInfoPropertyElapsedPlaybackTime] = elapsed
    info[MPNowPlayingInfoPropertyPlaybackRate] = currentRate
    info[MPNowPlayingInfoPropertyDefaultPlaybackRate] = rate
    MPNowPlayingInfoCenter.default().nowPlayingInfo = info
  }

  func stop() {
    artworkTask?.cancel()
    artworkTask = nil
    for (command, target) in commandTargets { command.removeTarget(target) }
    commandTargets = []
    info = [:]
    shown = nil
    MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
  }

  private func addCommands(for playback: Playback) {
    let center = MPRemoteCommandCenter.shared()
    let skip = NSNumber(value: Self.skipSeconds)
    center.skipBackwardCommand.preferredIntervals = [skip]
    center.skipForwardCommand.preferredIntervals = [skip]

    add(center.playCommand) { [weak playback] _ in playback?.play() }
    add(center.pauseCommand) { [weak playback] _ in playback?.pause() }
    add(center.togglePlayPauseCommand) { [weak playback] _ in playback?.toggle() }
    add(center.skipBackwardCommand) { [weak playback] _ in playback?.skip(byMs: -Self.skipSeconds * 1000) }
    add(center.skipForwardCommand) { [weak playback] _ in playback?.skip(byMs: Self.skipSeconds * 1000) }
    add(center.changePlaybackPositionCommand) { [weak playback] event in
      guard let event = event as? MPChangePlaybackPositionCommandEvent else { return }
      playback?.seek(toMs: event.positionTime * 1000)
    }
  }

  private func add(_ command: MPRemoteCommand, _ handler: @escaping (MPRemoteCommandEvent) -> Void) {
    command.isEnabled = true
    let target = command.addTarget { event in
      handler(event)
      return .success
    }
    commandTargets.append((command, target))
  }

  private func loadArtwork(_ address: String?) {
    guard let address, let url = URL(string: address) else { return }
    let task = URLSession.shared.dataTask(with: url) { [weak self] data, _, _ in
      guard let data, let image = UIImage(data: data) else { return }
      DispatchQueue.main.async {
        guard let self, self.artworkTask?.originalRequest?.url == url else { return }
        self.info[MPMediaItemPropertyArtwork] = MPMediaItemArtwork(boundsSize: image.size) { _ in image }
        // Makes the next status publish the picture together with a fresh position.
        self.shown = nil
      }
    }
    artworkTask = task
    task.resume()
  }
}
