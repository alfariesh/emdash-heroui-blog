internal import AVFoundation
internal import CoreMedia
internal import Foundation
internal import NitroModules

/// Plays one remote file at a time and reports every change. Main thread only.
final class Playback: NSObject {
  var onChange: ((AudioStatus) -> Void)?

  private let player = AVPlayer()
  private let nowPlaying = NowPlaying()
  private var observations: [NSKeyValueObservation] = []
  private var ticker: Any?
  private var hasEnded = false
  /// Where a seek is heading. Reported as the position, so the bar never jumps back while it runs.
  private var seekTargetMs: Double?

  func load(_ source: AudioSource, startMs: Double) throws {
    guard let url = URL(string: source.url) else { throw RuntimeError("\(source.url) is not a valid URL.") }
    unload()
    let item = AVPlayerItem(url: url)
    item.audioTimePitchAlgorithm = .timeDomain
    seekTargetMs = max(0, startMs)
    player.replaceCurrentItem(with: item)
    observe(item)
    nowPlaying.start(source, commands: self)
    report()
  }

  func play() {
    guard player.currentItem != nil else { return }
    let session = AVAudioSession.sharedInstance()
    do {
      try session.setCategory(.playback, mode: .spokenAudio)
      try session.setActive(true)
    } catch {
      // Another app, such as a phone call, holds the audio. The player waits and reports itself paused.
      report()
      return
    }
    player.play()
    report()
  }

  func pause() {
    player.pause()
    report()
  }

  func seek(toMs positionMs: Double) {
    let target = max(0, positionMs)
    seekTargetMs = target
    hasEnded = false
    // Before the file is ready, itemStatusChanged() starts the seek.
    if player.currentItem?.status == .readyToPlay { runSeek(target) }
    report()
  }

  func skip(byMs offset: Double) {
    let end = durationMs > 0 ? durationMs : .infinity
    seek(toMs: min(positionMs + offset, end))
  }

  func toggle() {
    if player.timeControlStatus == .paused { play() } else { pause() }
  }

  func setRate(_ rate: Double) {
    player.defaultRate = Float(rate)
    if player.timeControlStatus != .paused { player.rate = Float(rate) }
    report()
  }

  func unload() {
    observations.forEach { $0.invalidate() }
    observations = []
    if let ticker { player.removeTimeObserver(ticker) }
    ticker = nil
    NotificationCenter.default.removeObserver(self)
    player.pause()
    let hadItem = player.currentItem != nil
    player.replaceCurrentItem(with: nil)
    hasEnded = false
    seekTargetMs = nil
    nowPlaying.stop()
    if hadItem {
      // Lets the audio this app interrupted carry on.
      try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }
  }

  private func observe(_ item: AVPlayerItem) {
    observations = [
      item.observe(\.status) { [weak self] _, _ in DispatchQueue.main.async { self?.itemStatusChanged(item) } },
      item.observe(\.duration) { [weak self] _, _ in DispatchQueue.main.async { self?.report() } },
      player.observe(\.timeControlStatus) { [weak self] _, _ in DispatchQueue.main.async { self?.report() } },
    ]
    let interval = CMTime(value: 1, timescale: 10)
    ticker = player.addPeriodicTimeObserver(forInterval: interval, queue: .main) { [weak self] _ in self?.report() }
    let center = NotificationCenter.default
    center.addObserver(self, selector: #selector(playedToEnd), name: .AVPlayerItemDidPlayToEndTime, object: item)
    center.addObserver(
      self, selector: #selector(interrupted), name: AVAudioSession.interruptionNotification,
      object: AVAudioSession.sharedInstance())
  }

  private func itemStatusChanged(_ item: AVPlayerItem) {
    guard item === player.currentItem else { return }
    if item.status == .readyToPlay, let target = seekTargetMs { runSeek(target) }
    report()
  }

  private func runSeek(_ target: Double) {
    let time = CMTime(seconds: target / 1000, preferredTimescale: 1000)
    player.seek(to: time, toleranceBefore: .zero, toleranceAfter: .zero) { [weak self] _ in
      DispatchQueue.main.async {
        guard let self else { return }
        // A newer seek may be on its way.
        if self.seekTargetMs == target { self.seekTargetMs = nil }
        self.report()
      }
    }
  }

  @objc private func playedToEnd() {
    DispatchQueue.main.async {
      self.hasEnded = true
      self.report()
    }
  }

  /// A phone call or alarm. The system pauses the player itself.
  @objc private func interrupted(_ notification: Notification) {
    let info = notification.userInfo
    guard let typeValue = info?[AVAudioSessionInterruptionTypeKey] as? UInt,
      AVAudioSession.InterruptionType(rawValue: typeValue) == .ended,
      let optionsValue = info?[AVAudioSessionInterruptionOptionKey] as? UInt,
      AVAudioSession.InterruptionOptions(rawValue: optionsValue).contains(.shouldResume)
    else { return }
    DispatchQueue.main.async { self.play() }
  }

  private var positionMs: Double {
    if let seekTargetMs { return seekTargetMs }
    let seconds = player.currentTime().seconds
    return seconds.isFinite ? max(0, seconds * 1000) : 0
  }

  private var durationMs: Double {
    let seconds = player.currentItem?.duration.seconds ?? 0
    return seconds.isFinite ? seconds * 1000 : 0
  }

  private func report() {
    guard let item = player.currentItem else { return }
    let status = AudioStatus(
      isLoaded: item.status == .readyToPlay,
      isPlaying: player.timeControlStatus == .playing,
      wantsToPlay: player.timeControlStatus != .paused && !hasEnded,
      hasEnded: hasEnded,
      positionMs: positionMs,
      durationMs: durationMs,
      error: item.status == .failed ? item.error?.localizedDescription ?? "The audio could not be played." : nil
    )
    nowPlaying.update(status, rate: Double(player.defaultRate))
    onChange?(status)
  }
}
