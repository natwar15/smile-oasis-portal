import React, { useEffect, useRef } from 'react';

interface GooglyFaceProps {
  /** 0 = worried/small smile, 0.5 = neutral, 1 = big happy smile. Default 0.75 */
  mood?: number;
  /** Extra CSS classes on the SVG */
  className?: string;
}

/**
 * Animated googly-eyed face.
 * Pupils follow the mouse cursor and drift back toward bottom-left when idle.
 * The smile width/shape reacts to the `mood` prop (0–1).
 */
const GooglyFace: React.FC<GooglyFaceProps> = ({ mood = 0.75, className }) => {
  const leftPupilRef = useRef<SVGCircleElement>(null);
  const rightPupilRef = useRef<SVGCircleElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const restX = -5;
    const restY = 4;
    const maxR = 9;
    let animFrame: number;
    let mouseX = 0;
    let mouseY = 0;
    let hasMouseMoved = false;
    let idleTimer: ReturnType<typeof setTimeout>;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    let curLX = restX, curLY = restY, curRX = restX, curRY = restY;

    const leftCenter = { cx: 120, cy: 115 };
    const rightCenter = { cx: 195, cy: 115 };

    const clamp = (dx: number, dy: number) => {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > maxR) return { x: (dx / dist) * maxR, y: (dy / dist) * maxR };
      return { x: dx, y: dy };
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      hasMouseMoved = true;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { hasMouseMoved = false; }, 3000);
    };

    const animate = () => {
      if (!svgRef.current || !leftPupilRef.current || !rightPupilRef.current) {
        animFrame = requestAnimationFrame(animate);
        return;
      }

      let targetLX = restX, targetLY = restY;
      let targetRX = restX, targetRY = restY;

      if (hasMouseMoved) {
        const rect = svgRef.current.getBoundingClientRect();
        const scaleX = 315 / rect.width;
        const scaleY = 315 / rect.height;
        const svgMouseX = (mouseX - rect.left) * scaleX;
        const svgMouseY = (mouseY - rect.top) * scaleY;

        const ldx = svgMouseX - leftCenter.cx;
        const ldy = svgMouseY - leftCenter.cy;
        const lClamped = clamp(ldx * 0.15, ldy * 0.15);
        targetLX = lClamped.x;
        targetLY = lClamped.y;

        const rdx = svgMouseX - rightCenter.cx;
        const rdy = svgMouseY - rightCenter.cy;
        const rClamped = clamp(rdx * 0.15, rdy * 0.15);
        targetRX = rClamped.x;
        targetRY = rClamped.y;
      }

      curLX = lerp(curLX, targetLX, 0.08);
      curLY = lerp(curLY, targetLY, 0.08);
      curRX = lerp(curRX, targetRX, 0.08);
      curRY = lerp(curRY, targetRY, 0.08);

      leftPupilRef.current.setAttribute('cx', (leftCenter.cx + curLX).toString());
      leftPupilRef.current.setAttribute('cy', (leftCenter.cy + curLY).toString());
      rightPupilRef.current.setAttribute('cx', (rightCenter.cx + curRX).toString());
      rightPupilRef.current.setAttribute('cy', (rightCenter.cy + curRY).toString());

      animFrame = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMouseMove);
    animFrame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(animFrame);
      clearTimeout(idleTimer);
    };
  }, []);

  // ----- Expression geometry driven by mood (0–1) -----
  // Clamp mood to [0, 1]
  const m = Math.max(0, Math.min(1, mood));

  // ===== MOUTH: frown (m=0) → neutral (m=0.5) → wide grin (m=1) =====
  // At m=0 the curve goes UP (frown), at m=1 it goes way DOWN (big smile)
  const mouthLeft = 130 - m * 20;   // 130 → 110
  const mouthRight = 184 + m * 20;  // 184 → 204
  const mouthY = 185;
  // Control point Y: below mouthY = smile, above = frown
  // m=0 → 175 (frown: CP above mouth), m=0.5 → 195 (slight smile), m=1 → 218 (huge grin)
  const cpY = 170 + m * 48;

  // Build path strings
  const mouthPath = `M ${mouthLeft} ${mouthY} C ${mouthLeft + 15} ${cpY} ${mouthRight - 15} ${cpY} ${mouthRight} ${mouthY}`;
  const mouthClipPath = `${mouthPath} Z`;

  // Teeth: only visible when smiling (m > 0.4)
  const teethOpacity = m > 0.4 ? Math.min(1, (m - 0.4) * 2.5) : 0;
  const teethH = 6 + m * 8;

  // Tongue: only visible when happy
  const tongueOpacity = m > 0.5 ? (m - 0.5) * 2 * 0.55 : 0;
  const tongueRx = 6 + m * 10;
  const tongueRy = 3 + m * 4;
  const tongueY = mouthY + 14 + m * 8;

  // Smile corner lines — only visible when mood > 0.5
  const cornerOpacity = m > 0.5 ? (m - 0.5) * 2 * 0.5 : 0;

  // Mouth stroke width: thicker frown when upset
  const mouthStrokeWidth = 2.5 + (1 - m) * 1.5;  // 4 → 2.5

  // ===== EYEBROWS: dramatically different for sad vs happy =====
  // browLift: positive lifts outer ends (happy), negative drops them (sad)
  const browLift = -6 + m * 12;  // -6 (sad) → +6 (happy)
  // browInner: inner end drops when sad (furrowed)
  const browInnerDrop = (1 - m) * 8;  // 8 (sad furrowed) → 0 (happy)
  // browThickness
  const browThickness = 3 + (1 - m) * 2;  // thicker when upset

  // ===== EYES: wide open when happy, droopy/squinting when sad =====
  // Eye vertical radius: full open → squished
  const eyeRY = 22 + m * 10;  // 22 (squished sad) → 32 (wide happy)
  const eyeRX = 28;  // horizontal stays constant
  // Eye center shifts down slightly when sad (droopy)
  const eyeCenterY = 118 - m * 4;  // 118 (droopy) → 114 (alert)
  // Pupil size: smaller when sad, bigger when happy (excited)
  const pupilR = 10 + m * 4;  // 10 → 14

  // ===== EYELIDS: drooping overlay when sad =====
  // At m=0, eyelids cover top ~40% of eye. At m=1, fully open (no lid)
  const lidDroop = (1 - m) * 0.45;  // 0.45 (very droopy) → 0 (none)

  // ===== TEARS: appear when very upset (m < 0.25) =====
  const tearOpacity = m < 0.25 ? (0.25 - m) * 4 : 0;  // 0→1 as m goes 0.25→0
  const tearSize = 2 + (0.25 - Math.min(m, 0.25)) * 12;  // bigger when sadder

  // ===== CHEEK BLUSH: rosy when happy, fades when sad =====
  const blushOpacity = m * 0.35;  // 0 (sad) → 0.35 (happy)

  // Face color: VIVID shift from bright red (m=0) → orange → yellow → green (m=1)
  const hue = m * 130;
  const sat = 75 + m * 10;
  const light1 = 50 + m * 2;
  const light2 = 42 + m * 2;
  const faceColor1 = `hsl(${hue}, ${sat}%, ${light1}%)`;
  const faceColor2 = `hsl(${hue}, ${sat}%, ${light2}%)`;

  // Stroke color — equally vivid, slightly darker
  const strokeColor = `hsl(${hue}, ${sat + 5}%, ${light2 - 12}%)`;

  // Sparkle colors also shift with mood
  const sparkleColor = `hsl(${hue}, ${sat}%, ${light1 + 10}%)`;
  // Sparkles only visible when happy
  const sparkleBaseOpacity = m > 0.4 ? (m - 0.4) * 1.5 : 0;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 315 315"
      className={className || 'w-full max-w-xs lg:max-w-sm h-auto drop-shadow-xl'}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="faceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={faceColor1} />
          <stop offset="100%" stopColor={faceColor2} />
        </linearGradient>
        <linearGradient id="cheekGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E76F51" stopOpacity={0.2 + m * 0.15} />
          <stop offset="100%" stopColor="#E76F51" stopOpacity={0.1 + m * 0.05} />
        </linearGradient>
        <radialGradient id="eyeShine" cx="35%" cy="30%" r="50%">
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="#f0f0f0" />
        </radialGradient>
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#1a1a1a" floodOpacity="0.12" />
        </filter>
        <clipPath id="mouthClip"><path d={mouthClipPath} /></clipPath>
      </defs>

      {/* Main face circle */}
      <circle cx="157" cy="155" r="120" fill="url(#faceGrad)" filter="url(#softShadow)" />
      <ellipse cx="135" cy="115" rx="65" ry="70" fill="white" opacity="0.07" />

      {/* Left eyeball */}
      <ellipse cx="120" cy={eyeCenterY} rx={eyeRX} ry={eyeRY} fill="url(#eyeShine)" stroke="#e8e8e8" strokeWidth="1" />
      <circle ref={leftPupilRef} cx="115" cy={eyeCenterY + 3} r={pupilR} fill="#264653" />
      <circle cx="112" cy={eyeCenterY - 6} r="4" fill="white" opacity="0.9" />
      <circle cx="118" cy={eyeCenterY - 2} r="2" fill="white" opacity="0.6" />
      {/* Left eyelid (droops when sad) */}
      {lidDroop > 0.02 && (
        <ellipse cx="120" cy={eyeCenterY - eyeRY + eyeRY * lidDroop} rx={eyeRX + 2} ry={eyeRY * lidDroop + 2} fill={faceColor1} opacity="0.85" />
      )}

      {/* Right eyeball */}
      <ellipse cx="195" cy={eyeCenterY} rx={eyeRX} ry={eyeRY} fill="url(#eyeShine)" stroke="#e8e8e8" strokeWidth="1" />
      <circle ref={rightPupilRef} cx="190" cy={eyeCenterY + 3} r={pupilR} fill="#264653" />
      <circle cx="187" cy={eyeCenterY - 6} r="4" fill="white" opacity="0.9" />
      <circle cx="193" cy={eyeCenterY - 2} r="2" fill="white" opacity="0.6" />
      {/* Right eyelid (droops when sad) */}
      {lidDroop > 0.02 && (
        <ellipse cx="195" cy={eyeCenterY - eyeRY + eyeRY * lidDroop} rx={eyeRX + 2} ry={eyeRY * lidDroop + 2} fill={faceColor1} opacity="0.85" />
      )}

      {/* Eyebrows — dramatically different for sad vs happy */}
      {/* Left brow: inner end drops when sad (furrowed look) */}
      <path d={`M 88 ${82 - browLift * 0.5} Q 110 ${68 - browLift} 148 ${78 + browInnerDrop}`} stroke={strokeColor} strokeWidth={browThickness} fill="none" strokeLinecap="round" />
      {/* Right brow: mirror */}
      <path d={`M 167 ${78 + browInnerDrop} Q 205 ${68 - browLift} 227 ${82 - browLift * 0.5}`} stroke={strokeColor} strokeWidth={browThickness} fill="none" strokeLinecap="round" />

      {/* Nose */}
      <path d="M 155 140 Q 150 155 157 158 Q 164 155 159 140" fill={faceColor2} opacity="0.5" />

      {/* ===== Mood-reactive mouth (frown ↔ smile) ===== */}
      {/* Mouth fill: white when smiling, skin-colored when frowning */}
      <path d={mouthPath} fill={m > 0.45 ? 'white' : faceColor2} stroke={strokeColor} strokeWidth={mouthStrokeWidth} strokeLinejoin="round" strokeLinecap="round">
        <animate attributeName="d" dur="0.001s" fill="freeze" />
      </path>
      {/* Teeth band — only when smiling */}
      {teethOpacity > 0 && (
        <rect x={mouthLeft} y={mouthY} width={mouthRight - mouthLeft} height={teethH} rx="3" fill="#fafafa" clipPath="url(#mouthClip)" opacity={teethOpacity} />
      )}
      {/* Gum line — only when smiling */}
      {teethOpacity > 0 && (
        <path d={`M ${mouthLeft + 5} ${mouthY + 1} Q 157 ${mouthY - 2} ${mouthRight - 5} ${mouthY + 1}`} fill="none" stroke="#f0a0a0" strokeWidth="1.2" opacity={teethOpacity * 0.45} />
      )}
      {/* Teeth bottom edge */}
      {teethOpacity > 0 && (
        <path d={`M ${mouthLeft + 8} ${mouthY + teethH - 1} Q 157 ${mouthY + teethH + 1} ${mouthRight - 8} ${mouthY + teethH - 1}`} fill="none" stroke="#e5e5e5" strokeWidth="0.8" opacity={teethOpacity} />
      )}
      {/* Tongue — only when happy */}
      {tongueOpacity > 0 && (
        <ellipse cx="157" cy={tongueY} rx={tongueRx} ry={tongueRy} fill="#e8877c" opacity={tongueOpacity} clipPath="url(#mouthClip)" />
      )}
      {/* Smile corner lines */}
      <path d={`M ${mouthLeft - 4} ${mouthY + 2} Q ${mouthLeft - 7} ${mouthY - 2} ${mouthLeft - 5} ${mouthY - 6}`} fill="none" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" opacity={cornerOpacity} />
      <path d={`M ${mouthRight + 4} ${mouthY + 2} Q ${mouthRight + 7} ${mouthY - 2} ${mouthRight + 5} ${mouthY - 6}`} fill="none" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" opacity={cornerOpacity} />

      {/* Cheeks — rosy blush only when happy */}
      <ellipse cx="80" cy="170" rx="22" ry="14" fill="#E76F51" opacity={blushOpacity} />
      <ellipse cx="234" cy="170" rx="22" ry="14" fill="#E76F51" opacity={blushOpacity} />

      {/* Tears — appear when very upset (m < 0.25) */}
      {tearOpacity > 0 && (
        <g opacity={tearOpacity}>
          {/* Left tear */}
          <ellipse cx="108" cy={eyeCenterY + eyeRY + 6} rx={tearSize * 0.5} ry={tearSize} fill="#6CB4EE" opacity="0.7">
            <animate attributeName="cy" values={`${eyeCenterY + eyeRY + 6};${eyeCenterY + eyeRY + 20};${eyeCenterY + eyeRY + 6}`} dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.7;0.3;0.7" dur="2s" repeatCount="indefinite" />
          </ellipse>
          {/* Right tear */}
          <ellipse cx="207" cy={eyeCenterY + eyeRY + 10} rx={tearSize * 0.5} ry={tearSize} fill="#6CB4EE" opacity="0.6">
            <animate attributeName="cy" values={`${eyeCenterY + eyeRY + 10};${eyeCenterY + eyeRY + 24};${eyeCenterY + eyeRY + 10}`} dur="2.3s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.6;0.2;0.6" dur="2.3s" repeatCount="indefinite" />
          </ellipse>
        </g>
      )}

      {/* Sparkle decorations — only visible when happy */}
      <g opacity={sparkleBaseOpacity}>
        <circle cx="55" cy="60" r="4" fill={sparkleColor}>
          <animate attributeName="opacity" values="0.8;0.2;0.8" dur="2.5s" repeatCount="indefinite" />
        </circle>
        <circle cx="260" cy="55" r="3" fill={sparkleColor}>
          <animate attributeName="opacity" values="0.6;0.1;0.6" dur="3s" repeatCount="indefinite" />
        </circle>
        <circle cx="270" cy="245" r="3.5" fill={faceColor1}>
          <animate attributeName="opacity" values="0.7;0.15;0.7" dur="2s" repeatCount="indefinite" />
        </circle>
        <g transform="translate(48, 240)">
          <line x1="-5" y1="0" x2="5" y2="0" stroke={sparkleColor} strokeWidth="2" strokeLinecap="round">
            <animate attributeName="opacity" values="0.7;0.15;0.7" dur="2.8s" repeatCount="indefinite" />
          </line>
          <line x1="0" y1="-5" x2="0" y2="5" stroke={sparkleColor} strokeWidth="2" strokeLinecap="round">
            <animate attributeName="opacity" values="0.7;0.15;0.7" dur="2.8s" repeatCount="indefinite" />
          </line>
        </g>
      </g>
    </svg>
  );
};

export default GooglyFace;
