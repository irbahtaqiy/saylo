import React from 'react';
import Svg, { Circle, G, Line, Path, Polygon, Rect } from 'react-native-svg';

interface IconProps {
  size?: number;
  color: string;
}

export function IslandIcon({ size = 22, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polygon
        points="12,3 21,9 12,15 3,9"
        stroke={color}
        strokeWidth={1.9}
        strokeLinejoin="round"
      />
      <Path
        d="M3 14.5L12 20.5L21 14.5"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function LanternIcon({ size = 22, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 5H15L17 9V16C17 17.1 16.1 18 15 18H9C7.9 18 7 17.1 7 16V9L9 5Z"
        stroke={color}
        strokeWidth={1.9}
        strokeLinejoin="round"
      />
      <Line x1="12" y1="2" x2="12" y2="5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      <Line x1="9" y1="21" x2="15" y2="21" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      <Circle cx="12" cy="12" r="2.2" fill={color} />
    </Svg>
  );
}

export function BookSearchIcon({ size = 22, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 5.5C4 4.4 4.9 3.5 6 3.5H19V18.5H6C4.9 18.5 4 19.4 4 20.5V5.5Z"
        stroke={color}
        strokeWidth={1.9}
        strokeLinejoin="round"
      />
      <Path
        d="M4 20.5C4 19.4 4.9 18.5 6 18.5H19"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
      />
      <Line x1="8.5" y1="8.5" x2="15" y2="8.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      <Line x1="8.5" y1="12.5" x2="13" y2="12.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
}

export function ProfileIcon({ size = 22, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="3.6" stroke={color} strokeWidth={1.9} />
      <Path
        d="M5 20C5 16.4 8.1 14 12 14C15.9 14 19 16.4 19 20"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function AudioWaveIcon({ size = 20, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 5L6 9H3V15H6L11 19V5Z"
        stroke={color}
        strokeWidth={1.9}
        strokeLinejoin="round"
      />
      <Path
        d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
      />
      <Path
        d="M18.8 6C21.2 8.4 21.2 15.6 18.8 18"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function SlowPaceIcon({ size = 20, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={1.9} />
      <Path
        d="M12 7.5V12L15 14"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MicIcon({ size = 20, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="9" y="3" width="6" height="11" rx="3" stroke={color} strokeWidth={1.9} />
      <Path
        d="M5.5 11.5C5.5 15.1 8.4 18 12 18C15.6 18 18.5 15.1 18.5 11.5"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
      />
      <Line x1="12" y1="18" x2="12" y2="21.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
}

export function CheckMarkIcon({ size = 18, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12.5L9.5 17L19 7.5"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CloseIcon({ size = 20, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth={2.1} strokeLinecap="round" />
      <Line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth={2.1} strokeLinecap="round" />
    </Svg>
  );
}

export function WhyInfoIcon({ size = 18, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.9} />
      <Line x1="12" y1="11" x2="12" y2="16.5" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Circle cx="12" cy="7.8" r="1.1" fill={color} />
    </Svg>
  );
}

export function ThemeToggleIcon({
  size = 20,
  color,
  isDark,
}: IconProps & { isDark: boolean }) {
  if (isDark) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="4.5" stroke={color} strokeWidth={1.9} />
        <Line x1="12" y1="2.5" x2="12" y2="5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
        <Line x1="12" y1="19" x2="12" y2="21.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
        <Line x1="2.5" y1="12" x2="5" y2="12" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
        <Line x1="19" y1="12" x2="21.5" y2="12" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 14.5A8 8 0 0 1 9.5 4A8.5 8.5 0 1 0 20 14.5Z"
        stroke={color}
        strokeWidth={1.9}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SoundToggleIcon({
  size = 18,
  color,
  muted,
}: IconProps & { muted: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 5L6 9H3V15H6L11 19V5Z"
        stroke={color}
        strokeWidth={1.9}
        strokeLinejoin="round"
      />
      {muted ? (
        <G>
          <Line x1="15.5" y1="9.5" x2="20.5" y2="14.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
          <Line x1="20.5" y1="9.5" x2="15.5" y2="14.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
        </G>
      ) : (
        <G>
          <Path
            d="M15.2 8.8C16.6 10.2 16.6 13.8 15.2 15.2"
            stroke={color}
            strokeWidth={1.9}
            strokeLinecap="round"
          />
          <Path
            d="M18.3 6.2C20.8 8.7 20.8 15.3 18.3 17.8"
            stroke={color}
            strokeWidth={1.9}
            strokeLinecap="round"
          />
        </G>
      )}
    </Svg>
  );
}

export function SparkStarIcon({ size = 16, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3L14.3 9.7L21 12L14.3 14.3L12 21L9.7 14.3L3 12L9.7 9.7L12 3Z"
        fill={color}
      />
    </Svg>
  );
}

export function OrigamiBoatIcon({ size = 18, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polygon
        points="12,4 7,13 17,13"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Polygon
        points="3,13 21,13 17.5,19 6.5,19"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CompassIcon({ size = 18, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={1.8} />
      <Polygon
        points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function AwardMedalIcon({ size = 18, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="9.5" r="5.5" stroke={color} strokeWidth={1.8} />
      <Path
        d="M8.5 14L7 21L12 18.5L17 21L15.5 14"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SettingsIcon({ size = 19, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3.2" stroke={color} strokeWidth={1.9} />
      <Path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 16, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 6L15 12L9 18"
        stroke={color}
        strokeWidth={2.1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function LockIcon({ size = 20, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="5"
        y="11"
        width="14"
        height="10"
        rx="3"
        stroke={color}
        strokeWidth={2}
      />
      <Path
        d="M8 11V7.5C8 5.29 9.79 3.5 12 3.5C14.21 3.5 16 5.29 16 7.5V11"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Circle cx="12" cy="16" r="1.4" fill={color} />
    </Svg>
  );
}

export function TrophyIcon({ size = 22, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 4H17V10.5C17 13.26 14.76 15.5 12 15.5C9.24 15.5 7 13.26 7 10.5V4Z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M7 6H4.5C4.5 9 5.5 10.8 7.5 11.2"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
      />
      <Path
        d="M17 6H19.5C19.5 9 18.5 10.8 16.5 11.2"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
      />
      <Line x1="12" y1="15.5" x2="12" y2="19.5" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Line x1="8.5" y1="19.5" x2="15.5" y2="19.5" stroke={color} strokeWidth={2.1} strokeLinecap="round" />
    </Svg>
  );
}

export function PlayIcon({ size = 20, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7.5 5.5L18.5 12L7.5 18.5V5.5Z"
        fill={color}
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
