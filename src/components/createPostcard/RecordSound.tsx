import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { File } from 'expo-file-system';
import { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { formStyles } from '../../styles/formStyles';

type Props = {
  audioUri: string | null;
  onAudioChange: (uri: string | null) => void;
  disabled: boolean;
};

export default function RecordSound({ audioUri, onAudioChange, disabled }: Props) {
  const [error, setError] = useState('');
  const recorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    directory: 'document',
  });
  const { isRecording, durationMillis } = useAudioRecorderState(recorder);
  const recordingSeconds = Math.floor(durationMillis / 1000);
  const audioPlayer = useAudioPlayer(audioUri);
  const audioStatus = useAudioPlayerStatus(audioPlayer);
  const hasRecordedAudio = audioUri !== null && !isRecording;

  async function startRecording() {
    setError('');
    try {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!granted) {
        setError('Giv adgang til mikrofonen for at optage lyd.');
        return;
      }

      if (audioStatus.playing) audioPlayer.pause();
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      setError('Kunne ikke starte optagelsen. Prøv igen.');
    }
  }

  async function stopRecording() {
    setError('');
    try {
      await recorder.stop();
      onAudioChange(recorder.uri);
      await setAudioModeAsync({ allowsRecording: false });
    } catch {
      setError('Kunne ikke afslutte optagelsen. Prøv igen.');
    }
  }

  function deleteRecording() {
    if (!audioUri) return;

    setError('');
    try {
      if (audioStatus.playing) audioPlayer.pause();
      if (Platform.OS === 'web') {
        if (audioUri.startsWith('blob:')) URL.revokeObjectURL(audioUri);
      } else if (audioUri.startsWith('file:')) {
        const recording = new File(audioUri);
        if (recording.exists) recording.delete();
      }
      onAudioChange(null);
    } catch {
      setError('Kunne ikke slette optagelsen. Prøv igen.');
    }
  }

  async function togglePlayback() {
    setError('');
    try {
      if (audioStatus.playing) {
        audioPlayer.pause();
        return;
      }

      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (audioStatus.didJustFinish || (audioStatus.duration > 0 && audioStatus.currentTime >= audioStatus.duration)) {
        await audioPlayer.seekTo(0);
      }
      audioPlayer.play();
    } catch {
      setError('Kunne ikke afspille lydoptagelsen. Prøv igen.');
    }
  }

  return (
    <View style={[formStyles.formSection, styles.recordVoiceBorder, styles.recordVoiceBackground]}>
      <Text style={formStyles.label}>Lyd</Text>
      <Pressable
        style={[formStyles.actionButton, styles.recordVoiceBorder, !hasRecordedAudio && formStyles.actionButtonWithIcon]}
        onPress={isRecording ? stopRecording : hasRecordedAudio ? deleteRecording : startRecording}
        disabled={disabled}
        accessibilityRole="button"
      >
        {!hasRecordedAudio && (
          <Image source={require('../../assets/icons/recordSound.png')} style={formStyles.actionIcon} accessible={false} />
        )}
        <Text style={[formStyles.actionText, !hasRecordedAudio && formStyles.actionTextWithIcon]}>
          {isRecording ? 'Stop optagelse' : hasRecordedAudio ? 'Slet lyd' : 'Optag lyd'}
        </Text>
      </Pressable>
      {isRecording && (
        <View style={styles.recordingIndicator}>
          <View style={styles.recordingDot} />
          <Text style={styles.recordingText}>Optager · {recordingSeconds} sek.</Text>
        </View>
      )}
      {hasRecordedAudio && (
        <Pressable
          style={[formStyles.actionButton, styles.recordVoiceBorder]}
          onPress={togglePlayback}
          disabled={disabled}
          accessibilityRole="button"
        >
          <Text style={formStyles.actionText}>{audioStatus.playing ? 'Pause' : 'Afspil lyd'}</Text>
        </Pressable>
      )}
      {error !== '' && <Text accessibilityRole="alert" style={formStyles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  recordVoiceBorder: { borderColor: '#51b588' },
  recordVoiceBackground: { backgroundColor: '#E2F5EB' },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#A12636',
  },
  recordingText: {
    color: '#A12636',
    fontWeight: '600',
  },
});
