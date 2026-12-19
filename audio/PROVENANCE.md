# Shared speech audio pack

Generated locally on 2026-11-03. No account, paid API, credential, remote synthesis, or upload of application text was used. The shipped application plays static MP3s and does not run a speech model. All devices receive the same recordings, without pitch or speed overrides.

## Voice and sources

- Voice: `en_US-ljspeech-high`, one US English female speaker, Piper.
- Model publisher: [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices). The repository metadata identifies the license as MIT. The [voice model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/high/MODEL_CARD) identifies the training dataset as public domain.
- Dataset: [LJ Speech](https://keithito.com/LJ-Speech-Dataset/), whose publisher describes its audio and text as public domain. Read speech from LibriVox; the synthetic voice is not a recording of a live performer delivering these app phrases.
- Model: https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ljspeech/high/en_US-ljspeech-high.onnx
- Model SHA-256: `5d4f08ba6a2a48c44592eed3ce56bf85e9de3dd4e20df90541ae68a8310c029a`
- Configuration: same URL with `.json` appended.
- Configuration SHA-256: `7e1f4634af596d83cca997fb7a931ba80b70f8a316a2655ee69c55365e0ace14`
- Offline generator: [Piper TTS 1.3.0](https://pypi.org/project/piper-tts/1.3.0/), GPL-3.0-or-later. Engine/model binaries are development tools, not bundled or served in this application. Generated recordings are not engine source or binaries.
- Encoding: FFmpeg/libmp3lame, MP3, mono, 22,050 Hz, 32 kbps. Model length scale 1.04, noise scale 0.667, noise width scale 0.8. Only leading/trailing low-level silence is trimmed, with a 100 ms tail pad.

This Cars edition includes only the 12 greetings from the Little World speech pack. Each vehicle has two MP3s (0 and 1) renamed from the original content-addressed files. No voice model is included.
