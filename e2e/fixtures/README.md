# 合成マイク音源

`a2.wav` はA2（110Hz）、48kHz、モノラル、16bit PCM、1秒間の正弦波。
振幅は最大値の30%。録音や個人情報は含まない。
Chromiumの `--use-file-for-fake-audio-capture` でループ入力し、実際のMediaDevices・Web Audio APIを検証する。
実マイクや実楽器の検証の代わりにはならない。
