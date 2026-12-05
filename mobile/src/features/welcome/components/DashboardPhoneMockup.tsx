import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

const SERVICES = [
  {
    name: 'Appointments',
    icon: 'calendar-outline',
  },
  {
    name: 'Records',
    icon: 'document-text-outline',
  },
  {
    name: 'Symptoms',
    icon: 'heart-outline',
  },
  {
    name: 'Medications',
    icon: 'medkit-outline',
  },
] as const;

type Props = {
  width: number;
  variant?: 'dashboard' | 'patient';
};

export default function DashboardPhoneMockup({
  variant = 'dashboard',
  width,
}: Props) {
  const scale = width / 162;
  const isPatient = variant === 'patient';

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
          height: width * (285 / 162),
          borderRadius: 26 * scale,
          padding: 4 * scale,
        },
      ]}
    >
      <View
        style={[
          styles.screen,
          {
            borderRadius: 22 * scale,
            padding: 9 * scale,
          },
        ]}
      >
        <View style={styles.notch} />

        <View style={styles.status}>
          <Text
            allowFontScaling={false}
            style={styles.statusText}
          >
            9:41
          </Text>

          <Ionicons
            name="battery-full"
            size={12}
            color="#142221"
          />
        </View>

        <Text
          allowFontScaling={false}
          style={styles.greeting}
        >
          {isPatient ? 'My health' : 'Good morning'}
        </Text>

        <Text
          allowFontScaling={false}
          style={styles.subtitle}
        >
          {isPatient ? 'Your care, organized.' : 'How are you feeling today?'}
        </Text>

        <LinearGradient
          colors={['#0B6E62', '#18A997']}
          style={styles.healthBanner}
        >
          <Text
            allowFontScaling={false}
            style={styles.bannerTitle}
          >
            {isPatient ? 'Upcoming visit' : 'Your health matters.'}
          </Text>

          <Text
            allowFontScaling={false}
            style={styles.bannerDescription}
          >
            {isPatient ? 'General consultation' : 'Schedule your next visit.'}
          </Text>

          <View style={styles.bookButton}>
            <Text
              allowFontScaling={false}
              style={styles.bookText}
            >
              {isPatient ? 'View details' : 'Book now'}
            </Text>
          </View>
        </LinearGradient>

        <Text
          allowFontScaling={false}
          style={styles.label}
        >
          {isPatient ? 'Health services' : 'Quick services'}
        </Text>

        <View style={styles.services}>
          {SERVICES.filter((service) => !isPatient || service.name === 'Records' || service.name === 'Medications').map((service) => (
            <View
              key={service.name}
              style={styles.service}
            >
              <Ionicons
                name={service.icon}
                size={15 * scale}
                color="#0B6E62"
              />

              <Text
                allowFontScaling={false}
                style={styles.serviceText}
              >
                {service.name}
              </Text>
            </View>
          ))}
        </View>

        <Text
          allowFontScaling={false}
          style={styles.label}
        >
          {isPatient ? 'Recent activity' : 'Your upcoming visit'}
        </Text>

        <Text
          allowFontScaling={false}
          style={styles.subtitle}
        >
          {isPatient ? 'Your consultation history.' : 'Stay on track with your care.'}
        </Text>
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
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: {
      width: 5,
      height: 8,
    },
    elevation: 7,
  },

  screen: {
    flex: 1,
    backgroundColor: '#FBFDFD',
    overflow: 'hidden',
  },

  notch: {
    position: 'absolute',
    alignSelf: 'center',
    top: 5,
    width: 45,
    height: 12,
    borderRadius: 10,
    backgroundColor: '#142221',
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  statusText: {
    fontSize: 7,
    fontWeight: '700',
    color: '#142221',
  },

  greeting: {
    marginTop: 17,
    fontSize: 12,
    fontWeight: '800',
    color: '#142D29',
  },

  subtitle: {
    marginTop: 3,
    fontSize: 7,
    lineHeight: 10,
    color: '#52665F',
  },

  healthBanner: {
    marginTop: 10,
    padding: 8,
    borderRadius: 10,
  },

  bannerTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  bannerDescription: {
    marginTop: 4,
    fontSize: 7,
    color: '#D4F5EC',
  },

  bookButton: {
    marginTop: 7,
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
  },

  bookText: {
    fontSize: 7,
    fontWeight: '600',
    color: '#0B6E62',
  },

  label: {
    marginTop: 10,
    marginBottom: 5,
    fontSize: 8,
    fontWeight: '700',
    color: '#142D29',
  },

  services: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 5,
  },

  service: {
    width: '48%',
    minHeight: 36,
    padding: 5,
    gap: 4,
    borderRadius: 7,
    backgroundColor: '#EAF5F2',
  },

  serviceText: {
    fontSize: 6.5,
    color: '#24695D',
  },
});
