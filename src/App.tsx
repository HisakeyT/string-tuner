import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Container,
  CssBaseline,
  Stack,
  TextField,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  createTheme,
} from '@mui/material'
import { instruments } from './constants/instruments'
import { TunerMeter } from './components/TunerMeter'
import { useMicrophone } from './hooks/useMicrophone'
import { detectPitch } from './lib/pitch/yin'
import type { Reading } from './lib/music/tuner'
import { loadSettings, saveSettings } from './lib/settings'
import { useReferenceTone } from './hooks/useReferenceTone'
import { midiToFrequency } from './lib/music/notes'
import { frequencyRange, PitchTracker } from './lib/pitch/tracker'
import { PwaUpdate } from './components/PwaUpdate'

export default function App() {
  const [settings, setSettings] = useState(loadSettings)
  const { instrumentId, tuningId, reference, mode } = settings
  useEffect(() => {
    saveSettings(settings)
  }, [settings])
  const tone = useReferenceTone()
  const [manual, setManual] = useState<number | null>(null)
  const [measurement, setReading] = useState<Reading | null>(null)
  const resetAt = useRef(0)
  const tracker = useRef(new PitchTracker())
  const instrument = instruments.find((i) => i.id === instrumentId)!
  const tuning =
    instrument.tunings.find((t) => t.id === tuningId) ?? instrument.tunings[0]
  const onFrame = useCallback(
    (frame: Float32Array, rate: number) => {
      if (performance.now() - resetAt.current < 200) return
      const pitch = detectPitch(frame, rate, frequencyRange(tuning, reference))
      setReading(tracker.current.update(pitch, tuning, reference, manual))
    },
    [tuning, manual, reference],
  )
  const mic = useMicrophone(onFrame)
  const reading = mic.state === 'listening' ? measurement : null
  function reset() {
    tracker.current.reset()
    setReading(null)
    resetAt.current = performance.now()
    tone.stop()
  }
  const active = mic.state === 'starting' || mic.state === 'listening'
  const message = {
    idle: 'マイクを開始して、弦を1本ずつ鳴らしてください。',
    starting: 'マイクの許可を待っています…',
    listening: reading
      ? '音を検出しています。'
      : '入力なし · 弦を1本ずつ鳴らしてください。',
    denied: 'マイクが許可されていません。ブラウザーの設定で許可してください。',
    unsupported:
      'このブラウザーではマイクを利用できません。HTTPSまたはlocalhostで開いてください。',
    unavailable:
      'マイクを利用できません。接続や他のアプリの使用状況を確認してください。',
    error: 'マイクの開始に失敗しました。もう一度お試しください。',
  }[mic.state]
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: mode === 'dark' ? '#8ed3b8' : '#256c58' },
          background: {
            default: mode === 'dark' ? '#102b27' : '#f5f4ee',
            paper: mode === 'dark' ? '#193932' : '#fdfcf7',
          },
        },
        typography: {
          fontFamily: 'system-ui, sans-serif',
          button: { textTransform: 'none', fontWeight: 600 },
        },
        shape: { borderRadius: 12 },
        components: {
          MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { minHeight: 48 } },
          },
          MuiToggleButton: { styleOverrides: { root: { minHeight: 44 } } },
        },
      }),
    [mode],
  )
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container
        component="main"
        maxWidth="sm"
        sx={{ py: { xs: 2, sm: 4 }, px: { xs: 2, sm: 3 } }}
      >
        <Box component="header" sx={{ mb: 2 }}>
          <Typography
            variant="overline"
            sx={{ letterSpacing: '.2em', color: 'primary.main' }}
          >
            GUITAR & BASS
          </Typography>
          <Typography variant="h1" sx={{ fontSize: 32, fontWeight: 600 }}>
            String Tuner
          </Typography>
          <Typography variant="caption" color="text.secondary">
            音声は端末内で解析し、外部へ送信しません。
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <TextField
            select
            fullWidth
            label="楽器・弦数"
            value={instrumentId}
            slotProps={{ select: { native: true } }}
            onChange={(event) => {
              const instrument = instruments.find(
                (i) => i.id === event.target.value,
              )!
              setSettings({
                ...settings,
                instrumentId: instrument.id,
                tuningId: 'standard',
              })
              setManual(null)
              reset()
            }}
          >
            {instruments.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            label="チューニング"
            value={tuning.id}
            slotProps={{ select: { native: true } }}
            onChange={(event) => {
              setSettings({ ...settings, tuningId: event.target.value })
              setManual(null)
              reset()
            }}
          >
            {instrument.tunings.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </TextField>
        </Stack>
        <TunerMeter reading={reading} tuning={tuning} />
        <ToggleButtonGroup
          exclusive
          fullWidth
          size="small"
          value={manual === null ? 'auto' : 'manual'}
          aria-label="弦の判定モード"
          onChange={(_, value: string | null) => {
            if (value) {
              setManual(value === 'auto' ? null : 0)
              reset()
            }
          }}
        >
          <ToggleButton value="auto">自動</ToggleButton>
          <ToggleButton value="manual">手動</ToggleButton>
        </ToggleButtonGroup>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(${tuning.strings.length}, minmax(0, 1fr))`,
            gap: 0.5,
            my: 1.5,
          }}
        >
          {tuning.strings.map((note, index) => (
            <Button
              key={index}
              variant={
                (manual ?? reading?.stringIndex) === index
                  ? 'contained'
                  : 'outlined'
              }
              aria-pressed={(manual ?? reading?.stringIndex) === index}
              aria-label={`${tuning.strings.length - index}弦 ${note.name}${note.octave}`}
              onClick={() => {
                setManual(index)
                reset()
              }}
              sx={{
                minWidth: 0,
                px: 0,
                flexDirection: 'column',
                lineHeight: 1.3,
                py: 1,
              }}
            >
              <Box component="span" sx={{ fontSize: 10 }}>
                {tuning.strings.length - index}弦
              </Box>
              <Box component="span">
                {note.name}
                <small>{note.octave}</small>
              </Box>
            </Button>
          ))}
        </Box>
        <Button
          fullWidth
          variant="contained"
          onClick={() => {
            reset()
            if (active) mic.stop()
            else void mic.start()
          }}
        >
          {active
            ? mic.state === 'starting'
              ? 'マイク開始をキャンセル'
              : 'マイクを停止'
            : 'マイクを開始'}
        </Button>
        <Box sx={{ minHeight: 44, mt: 1 }}>
          {['denied', 'unsupported', 'unavailable', 'error'].includes(
            mic.state,
          ) ? (
            <Alert severity="warning">{message}</Alert>
          ) : (
            <Typography
              role="status"
              variant="body2"
              color="text.secondary"
              sx={{ textAlign: 'center' }}
            >
              {message}
            </Typography>
          )}
        </Box>
        <Button
          fullWidth
          variant="outlined"
          onClick={() => {
            if (tone.playing) tone.stop()
            else {
              const index = manual ?? reading?.stringIndex ?? 0
              mic.stop()
              setReading(null)
              void tone.play(
                midiToFrequency(tuning.strings[index].midi, reference),
              )
            }
          }}
        >
          {tone.playing
            ? '基準音を停止'
            : `基準音を再生（${tuning.strings.length - (manual ?? reading?.stringIndex ?? 0)}弦）`}
        </Button>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', textAlign: 'center', my: 1 }}
        >
          基準音は停止ボタンを押すまで再生します。再生中はマイクを停止します。
        </Typography>
        {tone.error && <Alert severity="warning">{tone.error}</Alert>}
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          <TextField
            fullWidth
            select
            label="A4基準周波数"
            value={reference}
            slotProps={{ select: { native: true } }}
            onChange={(event) => {
              setSettings({
                ...settings,
                reference: Number(event.target.value),
              })
              reset()
            }}
          >
            {Array.from({ length: 81 }, (_, i) => i + 400).map((value) => (
              <option key={value} value={value}>
                {value} Hz
              </option>
            ))}
          </TextField>
          <TextField
            fullWidth
            select
            label="テーマ"
            value={mode}
            slotProps={{ select: { native: true } }}
            onChange={(event) =>
              setSettings({
                ...settings,
                mode: event.target.value === 'dark' ? 'dark' : 'light',
              })
            }
          >
            <option value="light">ライト</option>
            <option value="dark">ダーク</option>
          </TextField>
        </Stack>
        <PwaUpdate
          onUpdate={() => {
            mic.stop()
            reset()
          }}
        />
      </Container>
    </ThemeProvider>
  )
}
