internal import NitroModules

final class HybridAudioPlayer: HybridAudioPlayerSpec {
  private static let playback = Playback()

  static func setStatusListener(listener: (any Callback<(AudioStatus), Void>)?) throws {
    playback.onChange = listener.map { listener in { listener.callAndForget($0) } }
  }

  static func load(source: AudioSource, startMs: Double) throws {
    try playback.load(source, startMs: startMs)
  }

  static func play() throws { playback.play() }

  static func pause() throws { playback.pause() }

  static func seekTo(positionMs: Double) throws { playback.seek(toMs: positionMs) }

  static func setRate(rate: Double) throws { playback.setRate(rate) }

  static func unload() throws { playback.unload() }
}
