import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors } from '../../../constants/colors';

type MarkAsTakenButtonProps = {
  medicineName: string;
  prescriptionItemId: number;
  recording: boolean;
  disabled?: boolean;
  retryPending: boolean;
  onConfirm: (prescriptionItemId: number) => void;
};

export default function MarkAsTakenButton({
  medicineName,
  prescriptionItemId,
  recording,
  disabled = false,
  retryPending,
  onConfirm,
}: MarkAsTakenButtonProps) {
  const handlePress = () => {
    if (recording || disabled) {
      return;
    }

    Alert.alert(
      retryPending
        ? 'Retry dose confirmation?'
        : 'Confirm medication taken?',
      retryPending
        ? `CURA could not verify your previous confirmation for ${medicineName}. Retrying will use the same request, not create a new confirmation.`
        : `Have you actually taken your prescribed dose of ${medicineName}? Only confirm after taking it.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: retryPending ? 'Retry' : 'Confirm Taken',
          onPress: () => onConfirm(prescriptionItemId),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={handlePress}
        disabled={recording || disabled}
        accessibilityRole="button"
        accessibilityLabel={
          retryPending
            ? `Retry dose confirmation for ${medicineName}`
            : `Mark ${medicineName} as taken`
        }
        accessibilityState={{
          disabled: recording || disabled,
          busy: recording,
        }}
        style={[
          styles.button,
          (recording || disabled) && styles.disabled,
        ]}
      >
        {recording ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Text style={styles.buttonText}>
            {retryPending
              ? 'Retry Confirmation'
              : 'Mark as Taken'}
          </Text>
        )}
      </Pressable>

      {retryPending && (
        <Text style={styles.pendingNotice}>
          Previous confirmation could not be verified.
          Check medication history before retrying.
        </Text>
      )}

      <Text style={styles.disclaimer}>
        Only confirm a dose you actually took.
        This does not verify medication administration.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 9,
    marginTop: 8,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.5,
  },
  pendingNotice: {
    color: Colors.warning,
    fontSize: 12,
    lineHeight: 18,
  },
  disclaimer: {
    color: Colors.muted,
    fontSize: 11,
    lineHeight: 17,
  },
});
