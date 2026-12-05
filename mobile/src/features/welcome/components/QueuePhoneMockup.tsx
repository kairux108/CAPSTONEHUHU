import { Ionicons } from '@expo/vector-icons';

import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import MotionStep from '../animations/MotionStep';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

const VISIT_STAGES = [
  {
    label: 'Appointment booked',
    completed: true,
  },
  {
    label: 'Checked in',
    completed: true,
  },
  {
    label: 'Waiting for doctor',
    completed: false,
  },
  {
    label: 'Consultation',
    completed: false,
  },
] as const;

type Props = {
  width: number;
  progress: SharedValue<number>;
};

export default function QueuePhoneMockup({
  width,
  progress,
}: Props) {
  const scale = width / 145;
  const ringSize = 76 * scale;

  const ringMotion = useAnimatedStyle(() => {
    const value = Math.max(
      0,
      Math.min(1, progress.get() * 1.4)
    );

    return {
      opacity: value,
      transform: [
        {
          rotate: `${(1 - value) * -90}deg`,
        },
      ],
    };
  });

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[
        styles.phone,
        {
          width,
          height: 260 * scale,
          borderRadius: 23 * scale,
          padding: 4 * scale,
        },
      ]}
    >
      <View
        style={[
          styles.screen,
          {
            padding: 9 * scale,
            borderRadius: 19 * scale,
          },
        ]}
      >
        <View
          style={[
            styles.notch,
            {
              width: 38 * scale,
              height: 10 * scale,
              top: 5 * scale,
            },
          ]}
        />

        <View style={styles.status}>
          <Text
            allowFontScaling={false}
            style={[
              styles.statusText,
              { fontSize: 6 * scale },
            ]}
          >
            9:41
          </Text>

          <Ionicons
            name="battery-full"
            size={10 * scale}
            color="#142221"
          />
        </View>

        <Text
          allowFontScaling={false}
          style={[
            styles.greeting,
            {
              fontSize: 10 * scale,
              marginTop: 13 * scale,
            },
          ]}
        >
          Your appointment
        </Text>

        <Text
          allowFontScaling={false}
          style={[
            styles.subtitle,
            { fontSize: 7 * scale },
          ]}
        >
          Stay informed, every step.
        </Text>

        <View
          style={[
            styles.queueRing,
            {
              width: ringSize,
              height: ringSize,
              borderRadius: ringSize / 2,
              borderWidth: 0,
              marginVertical: 12 * scale,
            },
          ]}
        >
          <View
            pointerEvents="none"
            style={[
              styles.ringTrack,
              {
                width: ringSize,
                height: ringSize,
                borderRadius: ringSize / 2,
                borderWidth: 5 * scale,
              },
            ]}
          />

          <Animated.View
            pointerEvents="none"
            style={[
              styles.ringArc,
              {
                width: ringSize,
                height: ringSize,
                borderRadius: ringSize / 2,
                borderWidth: 5 * scale,
              },
              ringMotion,
            ]}
          />

          <Text
            allowFontScaling={false}
            style={[
              styles.queueNumber,
              { fontSize: 24 * scale },
            ]}
          >
            03
          </Text>

          <Text
            allowFontScaling={false}
            style={[
              styles.queueLabel,
              { fontSize: 6 * scale },
            ]}
          >
            Queue position
          </Text>
        </View>

        <Text
          allowFontScaling={false}
          style={[
            styles.progressTitle,
            { fontSize: 9 * scale },
          ]}
        >
          Visit progress
        </Text>

        {VISIT_STAGES.map((stage, index) => (
          <MotionStep
            key={stage.label}
            index={index}
            progress={progress}
            style={[
              styles.stage,
              { paddingVertical: 5 * scale },
            ]}
          >
            <View
              style={[
                styles.stageIcon,
                {
                  width: 11 * scale,
                  height: 11 * scale,
                  backgroundColor: stage.completed
                    ? '#B6DFD1'
                    : '#E4EFEA',
                },
              ]}
            >
              <Ionicons
                name={
                  stage.completed
                    ? 'checkmark'
                    : 'remove-outline'
                }
                size={8 * scale}
                color="#07665D"
              />
            </View>

            <Text
              allowFontScaling={false}
              style={[
                styles.stageText,
                { fontSize: 7 * scale },
              ]}
            >
              {stage.label}
            </Text>
          </MotionStep>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  phone: {
    backgroundColor: '#142221',
    borderWidth: 1,
    borderColor: '#778581',
    shadowColor: '#173C34',
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: {
      width: 4,
      height: 7,
    },
    elevation: 6,
  },

  screen: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#FBFDFD',
  },

  notch: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: '#142221',
    borderRadius: 10,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  statusText: {
    fontWeight: '700',
    color: '#142221',
  },

  greeting: {
    fontWeight: '800',
    color: '#142D29',
  },

  subtitle: {
    marginTop: 3,
    color: '#52665F',
  },

  queueRing: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5FCF8',
  },

  ringTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderColor: '#D5EEE8',
  },

  ringArc: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderColor: 'transparent',
    borderTopColor: '#108C7F',
    borderRightColor: '#108C7F',
  },

  queueNumber: {
    color: '#07665D',
    fontWeight: '800',
  },

  queueLabel: {
    textAlign: 'center',
    color: '#52665F',
  },

  progressTitle: {
    fontWeight: '700',
    color: '#142D29',
    marginBottom: 3,
  },

  stage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: '#DCE9E4',
  },

  stageIcon: {
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stageText: {
    flex: 1,
    color: '#305C52',
  },
});
