import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient as SvgGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

export function BookAppointmentIcon({ size = 46 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      <Defs>
        <SvgGradient id="calHeader" x1="0" y1="0" x2="52" y2="0">
          <Stop offset="0" stopColor="#0052D4" />
          <Stop offset="0.5" stopColor="#4364F7" />
          <Stop offset="1" stopColor="#6FB1FC" />
        </SvgGradient>
        <SvgGradient id="calBody" x1="0" y1="0" x2="0" y2="52">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#F1F5F9" />
        </SvgGradient>
        <SvgGradient id="badgeGrad" x1="0" y1="0" x2="16" y2="16">
          <Stop offset="0" stopColor="#0066FF" />
          <Stop offset="1" stopColor="#0047AB" />
        </SvgGradient>
      </Defs>

      <Rect x="7" y="11" width="38" height="34" rx="8" fill="#CBD5E1" opacity="0.45" />

      <Rect x="6" y="9" width="38" height="34" rx="8" fill="url(#calBody)" stroke="#E2E8F0" strokeWidth="1.2" />

      <Path
        d="M6 17C6 12.5817 9.58172 9 14 9H36C40.4183 9 44 12.5817 44 17V19H6V17Z"
        fill="url(#calHeader)"
      />

      <Rect x="13" y="6" width="3.2" height="6.5" rx="1.6" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="0.8" />
      <Rect x="23.4" y="6" width="3.2" height="6.5" rx="1.6" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="0.8" />
      <Rect x="33.8" y="6" width="3.2" height="6.5" rx="1.6" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="0.8" />

      <Circle cx="13" cy="25" r="2" fill="#94A3B8" />
      <Circle cx="19.5" cy="25" r="2" fill="#94A3B8" />
      <Circle cx="26" cy="25" r="2" fill="#94A3B8" />

      <Circle cx="13" cy="31" r="2" fill="#94A3B8" />
      <Circle cx="19.5" cy="31" r="2" fill="#0066FF" />
      <Circle cx="26" cy="31" r="2" fill="#94A3B8" />

      <Circle cx="13" cy="37" r="2" fill="#94A3B8" />
      <Circle cx="19.5" cy="37" r="2" fill="#94A3B8" />

      <Circle cx="35" cy="33" r="8" fill="url(#badgeGrad)" stroke="#FFFFFF" strokeWidth="1.5" />
      <Path d="M35 29.5V36.5M31.5 33H38.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function MyAppointmentsIcon({ size = 46 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      <Defs>
        <SvgGradient id="clockBezel" x1="0" y1="0" x2="52" y2="52">
          <Stop offset="0" stopColor="#06B6D4" />
          <Stop offset="1" stopColor="#0284C7" />
        </SvgGradient>
        <SvgGradient id="clockFace" x1="0" y1="0" x2="0" y2="40">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#F0FDFA" />
        </SvgGradient>
        <SvgGradient id="calMini" x1="0" y1="0" x2="16" y2="16">
          <Stop offset="0" stopColor="#0284C7" />
          <Stop offset="1" stopColor="#0369A1" />
        </SvgGradient>
      </Defs>

      <Circle cx="25" cy="27" r="18" fill="#CBD5E1" opacity="0.45" />

      <Circle cx="25" cy="25" r="18" fill="url(#clockBezel)" stroke="#CFFAFE" strokeWidth="1.2" />

      <Circle cx="25" cy="25" r="14" fill="url(#clockFace)" />

      <Circle cx="25" cy="14" r="1.3" fill="#0891B2" />
      <Circle cx="36" cy="25" r="1.3" fill="#0891B2" />
      <Circle cx="25" cy="36" r="1.3" fill="#0891B2" />
      <Circle cx="14" cy="25" r="1.3" fill="#0891B2" />

      <Path d="M25 25L20 18" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M25 25L31 20" stroke="#0284C7" strokeWidth="1.8" strokeLinecap="round" />
      <Circle cx="25" cy="25" r="2.5" fill="#0891B2" stroke="#FFFFFF" strokeWidth="1" />

      <Circle cx="38" cy="14" r="6.5" fill="url(#calMini)" stroke="#FFFFFF" strokeWidth="1.5" />
      <Path d="M35.5 14.5L37.2 16.2L40.5 12.8" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function PrescriptionsIcon({ size = 46 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      <Defs>
        <SvgGradient id="capsuleGradTop" x1="0" y1="0" x2="30" y2="30">
          <Stop offset="0" stopColor="#8B5CF6" />
          <Stop offset="1" stopColor="#6D28D9" />
        </SvgGradient>
        <SvgGradient id="capsuleGradBottom" x1="0" y1="0" x2="30" y2="30">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#E2E8F0" />
        </SvgGradient>
        <SvgGradient id="tabletGrad" x1="0" y1="0" x2="20" y2="20">
          <Stop offset="0" stopColor="#A78BFA" />
          <Stop offset="1" stopColor="#7C3AED" />
        </SvgGradient>
      </Defs>

      <Path
        d="M17 12L37 32"
        stroke="#CBD5E1"
        strokeWidth="15"
        strokeLinecap="round"
        opacity="0.45"
      />

      <Circle cx="16" cy="36" r="9" fill="url(#tabletGrad)" stroke="#FFFFFF" strokeWidth="1.5" />
      <Path d="M12 32L20 40" stroke="#EDE9FE" strokeWidth="1.6" strokeLinecap="round" />

      <G transform="rotate(45, 27, 23)">
        <Path
          d="M20 12C20 8.134 23.134 5 27 5C30.866 5 34 8.134 34 12V23H20V12Z"
          fill="url(#capsuleGradTop)"
        />
        <Path
          d="M23 8C23 8 25 7 28 7"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        <Rect x="19.5" y="22.5" width="15" height="2" fill="#EDE9FE" />

        <Path
          d="M20 24H34V35C34 38.866 30.866 42 27 42C23.134 42 20 38.866 20 35V24Z"
          fill="url(#capsuleGradBottom)"
          stroke="#E2E8F0"
          strokeWidth="0.8"
        />
      </G>

      <Path d="M37 9L38.2 12L41.2 13.2L38.2 14.4L37 17.4L35.8 14.4L32.8 13.2L35.8 12L37 9Z" fill="#FBBF24" />
    </Svg>
  );
}

export function PaymentsIcon({ size = 46 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      <Defs>
        <SvgGradient id="cardGrad" x1="0" y1="0" x2="42" y2="30">
          <Stop offset="0" stopColor="#059669" />
          <Stop offset="0.6" stopColor="#10B981" />
          <Stop offset="1" stopColor="#34D399" />
        </SvgGradient>
        <SvgGradient id="goldChip" x1="0" y1="0" x2="10" y2="8">
          <Stop offset="0" stopColor="#FDE68A" />
          <Stop offset="0.5" stopColor="#F59E0B" />
          <Stop offset="1" stopColor="#D97706" />
        </SvgGradient>
      </Defs>

      <Rect x="7" y="16" width="38" height="26" rx="6" fill="#CBD5E1" opacity="0.45" />

      <Rect
        x="6"
        y="13"
        width="40"
        height="26"
        rx="6"
        fill="url(#cardGrad)"
        stroke="#A7F3D0"
        strokeWidth="1.2"
      />

      <Path
        d="M6 19C15 15 32 15 46 22V19C46 15.6863 43.3137 13 40 13H12C8.68629 13 6 15.6863 6 19Z"
        fill="rgba(255,255,255,0.22)"
      />

      <Rect x="11" y="20" width="8" height="6.5" rx="1.8" fill="url(#goldChip)" stroke="#B45309" strokeWidth="0.6" />
      <Path d="M11 23.2H19M15 20V26.5" stroke="#92400E" strokeWidth="0.5" />

      <Path
        d="M24 21C25.5 22 25.5 24.5 24 25.5M26.5 19.5C28.8 21 28.8 25.5 26.5 27"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      <Circle cx="12" cy="33" r="1.3" fill="rgba(255,255,255,0.85)" />
      <Circle cx="16" cy="33" r="1.3" fill="rgba(255,255,255,0.85)" />
      <Circle cx="20" cy="33" r="1.3" fill="rgba(255,255,255,0.85)" />
      <Circle cx="24" cy="33" r="1.3" fill="rgba(255,255,255,0.85)" />

      <Circle cx="39" cy="31" r="3.8" fill="#FFFFFF" opacity="0.9" />
      <Circle cx="35" cy="31" r="3.8" fill="#FBBF24" opacity="0.85" />
    </Svg>
  );
}

export function LabResultsIcon({ size = 46 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      <Defs>
        <SvgGradient id="flaskLiquid" x1="0" y1="0" x2="30" y2="20">
          <Stop offset="0" stopColor="#F59E0B" />
          <Stop offset="1" stopColor="#D97706" />
        </SvgGradient>
        <SvgGradient id="flaskGlass" x1="0" y1="0" x2="52" y2="52">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#F8FAFC" />
        </SvgGradient>
      </Defs>

      <Path
        d="M21 10H31V18L41 38C42 40 40 43 37 43H15C12 43 10 40 11 38L21 18V10Z"
        fill="#CBD5E1"
        opacity="0.4"
      />

      <Path
        d="M21 9H31V17L40.5 37.5C41.8 40.1 39.9 43 37 43H15C12.1 43 10.2 40.1 11.5 37.5L21 17V9Z"
        fill="url(#flaskGlass)"
        stroke="#CBD5E1"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      <Rect x="19" y="7" width="14" height="3" rx="1.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />

      <Path
        d="M14.5 35L17.5 28C21 29 25 27 28 28.5C31 30 33 28.5 34.5 28L37.5 35C39 38 37 42 34 42H18C15 42 13 38 14.5 35Z"
        fill="url(#flaskLiquid)"
      />

      <Circle cx="21" cy="34" r="1.8" fill="#FEF3C7" opacity="0.9" />
      <Circle cx="27" cy="32" r="2.4" fill="#FEF3C7" opacity="0.85" />
      <Circle cx="32" cy="36" r="1.4" fill="#FEF3C7" opacity="0.9" />
      <Circle cx="25" cy="22" r="1.3" fill="#F59E0B" />

      <Path d="M29 25H33M28 29H34M26 33H35" stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" strokeLinecap="round" />

      <Path d="M15 37L22 22" stroke="rgba(255,255,255,0.8)" strokeWidth="1.6" strokeLinecap="round" />
    </Svg>
  );
}

export function MedicalRecordsIcon({ size = 46 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      <Defs>
        <SvgGradient id="folderGrad" x1="0" y1="0" x2="44" y2="40">
          <Stop offset="0" stopColor="#E11D48" />
          <Stop offset="1" stopColor="#BE123C" />
        </SvgGradient>
        <SvgGradient id="paperGrad" x1="0" y1="0" x2="0" y2="30">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#F8FAFC" />
        </SvgGradient>
      </Defs>

      <Rect x="8" y="13" width="36" height="30" rx="6" fill="#CBD5E1" opacity="0.45" />

      <Path d="M8 15C8 12.7909 9.79086 11 12 11H22L25 14H40C42.2091 14 44 15.7909 44 18V20H8V15Z" fill="#9F1239" />

      <Rect x="12" y="12" width="28" height="28" rx="4" fill="url(#paperGrad)" stroke="#E2E8F0" strokeWidth="1" />

      <Path
        d="M8 20H44V38C44 40.2091 42.2091 42 40 42H12C9.79086 42 8 40.2091 8 38V20Z"
        fill="url(#folderGrad)"
        stroke="#FDA4AF"
        strokeWidth="1"
      />

      <Rect x="21" y="9" width="10" height="4.5" rx="1.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.8" />

      <Circle cx="26" cy="31" r="7.5" fill="#FFFFFF" stroke="#FECDD3" strokeWidth="1" />
      <Path
        d="M20 31H22.5L24 28L25.8 34L27.5 29.5L28.8 31H32"
        stroke="#E11D48"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
