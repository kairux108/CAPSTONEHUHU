import { G, Path } from 'react-native-svg';

export default function PaperPlane() {
  return (
    <G>
      <Path
        d="M-15 -10 L16 0 -15 10 -8 0Z"
        fill="#0B6E62"
        stroke="#FFFFFF"
        strokeWidth={1.3}
        strokeLinejoin="round"
      />

      <Path
        d="M-15 -10 L-8 0 16 0Z"
        fill="#A7E3D3"
      />

      <Path
        d="M-8 0L16 0 -15 10Z"
        fill="#128C7B"
      />

      <Path
        d="M-8 0H16"
        stroke="#E8FAF5"
        strokeWidth={0.85}
      />
    </G>
  );
}
