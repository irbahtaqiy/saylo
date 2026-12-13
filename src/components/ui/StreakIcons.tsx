import React from 'react';
import Svg, { Path } from 'react-native-svg';

export function FlameIcon({
  size = 20,
  lit = true,
  color,
}: {
  size?: number;
  lit?: boolean;
  color?: string;
}) {
  const outer = color ?? (lit ? '#FF2E93' : '#38BDF8');
  const inner = lit ? '#FFD1E8' : '#E0F2FE';

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12.3 2.5C12.3 2.5 17.8 6.4 17.8 12.2C17.8 16.3 15.2 19.6 11.8 19.6C8.4 19.6 6 16.7 6 13.1C6 10.6 7.4 8.2 9.1 6.7C8.9 8.2 9.5 9.2 10.4 9.5C9.9 7.1 10.8 4.4 12.3 2.5Z"
        fill={outer}
      />
      <Path
        d="M12.1 10.8C12.1 10.8 14.7 12.7 14.7 15.3C14.7 17.1 13.5 18.4 11.9 18.4C10.3 18.4 9.2 17.1 9.2 15.5C9.2 13.8 10.5 12.1 12.1 10.8Z"
        fill={inner}
      />
    </Svg>
  );
}

export function ShieldFreezeIcon({
  size = 20,
  color = '#0EA5E9',
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2.8L4.5 6V11.8C4.5 16.5 7.7 20.4 12 21.6C16.3 20.4 19.5 16.5 19.5 11.8V6L12 2.8Z"
        fill={color}
        fillOpacity={0.16}
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M12 7.5V16.5M8.2 10L15.8 14M15.8 10L8.2 14"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}
