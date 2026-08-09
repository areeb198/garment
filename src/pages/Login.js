import React, { useState, useEffect } from 'react';
import { BsPerson, BsLock, BsShop, BsEye, BsEyeSlash } from 'react-icons/bs';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [demoHover, setDemoHover] = useState(null);

  useEffect(() => { setTimeout(() => setMounted(true), 100); }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) { setError('Please enter username and password'); return; }
    setLoading(true);
    setError('');
    const result = await window.electronAPI.login({ username, password });
    setLoading(false);
    if (result.success) { onLogin(result.user); }
    else { setError(result.error); }
  };

  const inputStyle = (field) => ({
    width: '100%', padding: '16px 16px 16px 48px',
    background: focusedField === field ? 'rgba(40,40,90,0.9)' : 'rgba(25,25,65,0.6)',
    border: `1.5px solid ${focusedField === field ? 'rgba(162,155,254,0.6)' : 'rgba(108,92,231,0.15)'}`,
    borderRadius: 14, color: 'white', fontSize: 14,
    fontFamily: "'Inter', sans-serif", outline: 'none',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: focusedField === field ? '0 0 20px rgba(108,92,231,0.15)' : 'none',
  });

  return (
    <div style={{
      height: '100vh', display: 'flex', overflow: 'hidden',
      background: '#080820', fontFamily: "'Inter', sans-serif",
    }}>

      {/* Left Panel - Decorative */}
      <div style={{
        flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(160deg, #0f0c29 0%, #1a1550 40%, #302b63 100%)',
        overflow: 'hidden',
      }}>
        {/* Garments Shop Realistic Illustration */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 900 700" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0a0825"/>
              <stop offset="50%" stopColor="#151040"/>
              <stop offset="100%" stopColor="#1a1250"/>
            </linearGradient>
            <linearGradient id="fabric1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6c5ce7"/>
              <stop offset="100%" stopColor="#4834d4"/>
            </linearGradient>
            <linearGradient id="fabric2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e17055"/>
              <stop offset="100%" stopColor="#d63031"/>
            </linearGradient>
            <linearGradient id="fabric3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00cec9"/>
              <stop offset="100%" stopColor="#0984e3"/>
            </linearGradient>
            <linearGradient id="fabric4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fdcb6e"/>
              <stop offset="100%" stopColor="#e17055"/>
            </linearGradient>
            <linearGradient id="fabric5" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fd79a8"/>
              <stop offset="100%" stopColor="#e84393"/>
            </linearGradient>
            <linearGradient id="fabric6" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a29bfe"/>
              <stop offset="100%" stopColor="#6c5ce7"/>
            </linearGradient>
            <linearGradient id="fabric7" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#55efc4"/>
              <stop offset="100%" stopColor="#00b894"/>
            </linearGradient>
            <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dfe6e9"/>
              <stop offset="50%" stopColor="#b2bec3"/>
              <stop offset="100%" stopColor="#636e72"/>
            </linearGradient>
            <linearGradient id="hangerMetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b2bec3"/>
              <stop offset="100%" stopColor="#636e72"/>
            </linearGradient>
            <radialGradient id="lightGlow">
              <stop offset="0%" stopColor="rgba(108,92,231,0.3)"/>
              <stop offset="100%" stopColor="transparent"/>
            </radialGradient>
            <filter id="shadow1"><feDropShadow dx="2" dy="4" stdDeviation="3" floodOpacity="0.3"/></filter>
            <filter id="shadow2"><feDropShadow dx="1" dy="2" stdDeviation="2" floodOpacity="0.25"/></filter>
            <filter id="glow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            <clipPath id="fabricWave1"><path d="M0 0 Q20 15 40 0 Q60 -15 80 0 L80 200 L0 200Z"/></clipPath>
          </defs>

          <rect width="900" height="700" fill="url(#bgGrad)"/>

          {/* Ambient light spots */}
          <circle cx="200" cy="150" r="200" fill="url(#lightGlow)" opacity="0.5"/>
          <circle cx="700" cy="500" r="250" fill="rgba(0,206,201,0.08)"/>
          <circle cx="450" cy="350" r="300" fill="rgba(253,121,168,0.05)"/>

          {/* Floor perspective lines */}
          <line x1="0" y1="550" x2="900" y2="550" stroke="rgba(108,92,231,0.08)" strokeWidth="1"/>
          <line x1="0" y1="580" x2="900" y2="580" stroke="rgba(108,92,231,0.05)" strokeWidth="1"/>
          <line x1="0" y1="610" x2="900" y2="610" stroke="rgba(108,92,231,0.03)" strokeWidth="1"/>

          {/* === CLOTHING RACK (main element) === */}
          <g transform="translate(50, 100)">
            {/* Rack horizontal bar */}
            <rect x="0" y="0" width="400" height="6" rx="3" fill="url(#metal)" filter="url(#shadow2)"/>
            {/* Rack legs */}
            <rect x="10" y="0" width="5" height="450" rx="2" fill="url(#metal)" filter="url(#shadow2)"/>
            <rect x="385" y="0" width="5" height="450" rx="2" fill="url(#metal)" filter="url(#shadow2)"/>
            {/* Rack feet */}
            <rect x="0" y="445" width="25" height="5" rx="2" fill="url(#metal)"/>
            <rect x="375" y="445" width="25" height="5" rx="2" fill="url(#metal)"/>

            {/* === SHIRT 1 - Purple Formal === */}
            <g transform="translate(30, 6)">
              <path d="M0 0 L-15 0 L-15 5 L-25 5 L-25 180 L45 180 L45 5 L35 5 L35 0 Z" fill="url(#fabric1)" filter="url(#shadow1)" opacity="0.9"/>
              {/* Collar */}
              <path d="M5 0 L15 20 L25 0" fill="none" stroke="#5a4bd1" strokeWidth="2"/>
              {/* Buttons */}
              <circle cx="20" cy="40" r="2.5" fill="rgba(255,255,255,0.3)"/>
              <circle cx="20" cy="65" r="2.5" fill="rgba(255,255,255,0.3)"/>
              <circle cx="20" cy="90" r="2.5" fill="rgba(255,255,255,0.3)"/>
              <circle cx="20" cy="115" r="2.5" fill="rgba(255,255,255,0.3)"/>
              <circle cx="20" cy="140" r="2.5" fill="rgba(255,255,255,0.3)"/>
              {/* Pocket */}
              <rect x="25" y="50" width="15" height="20" rx="2" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1"/>
              {/* Fabric fold lines */}
              <line x1="5" y1="30" x2="5" y2="170" stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
              <line x1="35" y1="30" x2="35" y2="170" stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
            </g>

            {/* === SHIRT 2 - Coral/Casual === */}
            <g transform="translate(85, 6)">
              <path d="M0 0 L-20 0 L-20 8 L-30 8 L-30 175 L50 175 L50 8 L40 8 L40 0 Z" fill="url(#fabric2)" filter="url(#shadow1)" opacity="0.85"/>
              {/* Round neck */}
              <path d="M5 0 Q20 15 35 0" fill="none" stroke="#c0392b" strokeWidth="2"/>
              {/* Placket */}
              <rect x="17" y="5" width="6" height="35" rx="1" fill="rgba(255,255,255,0.1)"/>
              <circle cx="20" cy="15" r="2" fill="rgba(255,255,255,0.3)"/>
              <circle cx="20" cy="28" r="2" fill="rgba(255,255,255,0.3)"/>
              {/* Sleeve creases */}
              <path d="M-20 15 Q-10 20 0 15" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="1"/>
              <path d="M40 15 Q30 20 20 15" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="1"/>
              {/* Bottom hem */}
              <line x1="-15" y1="173" x2="45" y2="173" stroke="rgba(0,0,0,0.1)" strokeWidth="1"/>
            </g>

            {/* === KURTA - Teal/Ethnic === */}
            <g transform="translate(155, 6)">
              <path d="M0 0 L-18 0 L-18 8 L-28 8 L-28 200 L48 200 L48 8 L38 8 L38 0 Z" fill="url(#fabric3)" filter="url(#shadow1)" opacity="0.88"/>
              {/* Mandarin collar */}
              <rect x="5" y="-3" width="30" height="12" rx="4" fill="#0984e3" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5"/>
              {/* Embroidery pattern */}
              <path d="M10 25 L20 20 L30 25 L20 30 Z" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
              <path d="M10 35 L20 30 L30 35 L20 40 Z" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1"/>
              <path d="M10 45 L20 40 L30 45 L20 50 Z" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
              {/* Side slits */}
              <line x1="-28" y1="140" x2="-28" y2="200" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5"/>
              <line x1="48" y1="140" x2="48" y2="200" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5"/>
              {/* Fabric texture */}
              <line x1="5" y1="60" x2="5" y2="195" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              <line x1="15" y1="60" x2="15" y2="195" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              <line x1="25" y1="60" x2="25" y2="195" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              <line x1="35" y1="60" x2="35" y2="195" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
            </g>

            {/* === DRESS - Peach/Flowy === */}
            <g transform="translate(225, 6)">
              <path d="M0 0 L-15 0 L-15 8 L-22 8 L-22 100 L-45 200 L55 200 L32 100 L32 8 L25 8 L25 0 Z" fill="url(#fabric4)" filter="url(#shadow1)" opacity="0.82"/>
              {/* V-neck */}
              <path d="M5 0 L20 25 L35 0" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="1.5"/>
              {/* Waistline */}
              <path d="M-22 100 Q20 95 32 100" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="1"/>
              {/* Flowing folds */}
              <path d="M-35 130 Q-20 140 -10 130 Q0 140 10 130 Q20 140 35 130" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.8"/>
              <path d="M-40 160 Q-20 170 0 160 Q20 170 45 160" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8"/>
            </g>

            {/* === SHIRT 3 - Pink/Casual === */}
            <g transform="translate(300, 6)">
              <path d="M0 0 L-18 0 L-18 8 L-28 8 L-28 170 L48 170 L48 8 L38 8 L38 0 Z" fill="url(#fabric5)" filter="url(#shadow1)" opacity="0.85"/>
              {/* Collar */}
              <path d="M3 0 L12 18 L20 0 L28 18 L37 0" fill="none" stroke="#c44569" strokeWidth="1.5"/>
              {/* Buttons */}
              <circle cx="20" cy="30" r="2.5" fill="rgba(255,255,255,0.3)"/>
              <circle cx="20" cy="55" r="2.5" fill="rgba(255,255,255,0.3)"/>
              <circle cx="20" cy="80" r="2.5" fill="rgba(255,255,255,0.3)"/>
              <circle cx="20" cy="105" r="2.5" fill="rgba(255,255,255,0.3)"/>
              <circle cx="20" cy="130" r="2.5" fill="rgba(255,255,255,0.3)"/>
            </g>

            {/* === SHIRT 4 - Lavender/Formal === */}
            <g transform="translate(355, 6)">
              <path d="M0 0 L-15 0 L-15 5 L-22 5 L-22 178 L42 178 L42 5 L35 5 L35 0 Z" fill="url(#fabric6)" filter="url(#shadow1)" opacity="0.88"/>
              {/* Spread collar */}
              <path d="M0 0 L-8 15 L10 10 L20 0 L30 10 L48 15 L40 0" fill="rgba(108,92,231,0.8)" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>
              {/* Cuff links hint */}
              <circle cx="-20" cy="5" r="2" fill="rgba(255,255,255,0.2)"/>
              <circle cx="40" cy="5" r="2" fill="rgba(255,255,255,0.2)"/>
              {/* Pocket square */}
              <path d="M28 55 L38 55 L38 65 L33 60 L28 65 Z" fill="rgba(255,255,255,0.15)"/>
            </g>

            {/* Hangers on rack */}
            {[50, 105, 175, 245, 320, 375].map((x, i) => (
              <g key={i} transform={`translate(${x}, -3)`}>
                <path d="M0 8 Q0 2 8 0 Q16 2 16 8" fill="none" stroke="url(#hangerMetal)" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="8" cy="-2" r="3" fill="none" stroke="url(#hangerMetal)" strokeWidth="1.5"/>
              </g>
            ))}
          </g>

          {/* === FABRIC ROLLS (right side) === */}
          <g transform="translate(650, 200)">
            {/* Roll 1 - Purple */}
            <g transform="translate(0, 0)">
              <ellipse cx="15" cy="15" rx="15" ry="15" fill="url(#fabric1)" opacity="0.9"/>
              <rect x="0" y="15" width="30" height="200" fill="url(#fabric1)" opacity="0.85"/>
              <ellipse cx="15" cy="215" rx="15" ry="15" fill="#4834d4" opacity="0.9"/>
              <ellipse cx="15" cy="15" rx="15" ry="15" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1"/>
              {/* Fabric texture lines */}
              <line x1="3" y1="30" x2="3" y2="200" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5"/>
              <line x1="8" y1="30" x2="8" y2="200" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5"/>
              <line x1="15" y1="30" x2="15" y2="200" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>
              <line x1="22" y1="30" x2="22" y2="200" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5"/>
              <line x1="27" y1="30" x2="27" y2="200" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5"/>
            </g>
            {/* Roll 2 - Coral */}
            <g transform="translate(40, 15)">
              <ellipse cx="15" cy="15" rx="15" ry="15" fill="url(#fabric2)" opacity="0.88"/>
              <rect x="0" y="15" width="30" height="185" fill="url(#fabric2)" opacity="0.83"/>
              <ellipse cx="15" cy="200" rx="15" ry="15" fill="#c0392b" opacity="0.9"/>
              <line x1="15" y1="30" x2="15" y2="185" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5"/>
            </g>
            {/* Roll 3 - Green */}
            <g transform="translate(80, 5)">
              <ellipse cx="15" cy="15" rx="15" ry="15" fill="url(#fabric7)" opacity="0.85"/>
              <rect x="0" y="15" width="30" height="195" fill="url(#fabric7)" opacity="0.8"/>
              <ellipse cx="15" cy="210" rx="15" ry="15" fill="#00b894" opacity="0.9"/>
              <line x1="15" y1="30" x2="15" y2="195" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5"/>
            </g>
            {/* Roll 4 - Gold */}
            <g transform="translate(120, 20)">
              <ellipse cx="12" cy="12" rx="12" ry="12" fill="url(#fabric4)" opacity="0.82"/>
              <rect x="0" y="12" width="24" height="180" fill="url(#fabric4)" opacity="0.78"/>
              <ellipse cx="12" cy="192" rx="12" ry="12" fill="#e17055" opacity="0.9"/>
              <line x1="12" y1="24" x2="12" y2="180" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
            </g>
          </g>

          {/* === SEWING MACHINE (bottom left) === */}
          <g transform="translate(80, 480)" filter="url(#shadow2)">
            {/* Base */}
            <rect x="0" y="60" width="140" height="12" rx="3" fill="url(#metal)" opacity="0.7"/>
            {/* Body */}
            <rect x="15" y="15" width="25" height="48" rx="5" fill="#2d3436" opacity="0.6"/>
            <rect x="15" y="15" width="25" height="48" rx="5" fill="none" stroke="rgba(108,92,231,0.2)" strokeWidth="1"/>
            {/* Wheel */}
            <circle cx="27" cy="15" r="12" fill="none" stroke="url(#metal)" strokeWidth="2" opacity="0.6"/>
            <circle cx="27" cy="15" r="3" fill="rgba(108,92,231,0.3)"/>
            {/* Arm */}
            <rect x="40" y="20" width="65" height="8" rx="2" fill="#2d3436" opacity="0.5"/>
            {/* Needle area */}
            <rect x="100" y="10" width="12" height="55" rx="3" fill="#2d3436" opacity="0.55"/>
            <line x1="106" y1="65" x2="106" y2="78" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
            {/* Thread */}
            <path d="M27 3 Q50 -5 106 10" fill="none" stroke="rgba(108,92,231,0.4)" strokeWidth="1" strokeDasharray="3,2"/>
          </g>

          {/* === MANNEQUIN (right) === */}
          <g transform="translate(720, 320)" filter="url(#shadow2)">
            <ellipse cx="30" cy="15" rx="12" ry="15" fill="#2d3436" opacity="0.5"/>
            <ellipse cx="30" cy="15" rx="12" ry="15" fill="none" stroke="rgba(108,92,231,0.2)" strokeWidth="1"/>
            <path d="M18 30 Q8 55 12 90 Q18 110 30 115 Q42 110 48 90 Q52 55 42 30" fill="#2d3436" opacity="0.45"/>
            <path d="M18 30 Q8 55 12 90 Q18 110 30 115 Q42 110 48 90 Q52 55 42 30" fill="none" stroke="rgba(108,92,231,0.15)" strokeWidth="1"/>
            <line x1="30" y1="115" x2="30" y2="170" stroke="#2d3436" strokeWidth="3" opacity="0.5"/>
            <line x1="18" y1="170" x2="42" y2="170" stroke="#2d3436" strokeWidth="3" strokeLinecap="round" opacity="0.5"/>
            {/* Drape on mannequin */}
            <path d="M18 40 Q0 80 -5 140" fill="none" stroke="rgba(108,92,231,0.12)" strokeWidth="1.5"/>
            <path d="M42 40 Q60 80 65 140" fill="none" stroke="rgba(108,92,231,0.12)" strokeWidth="1.5"/>
          </g>

          {/* === MEASURING TAPE (hanging) === */}
          <g transform="translate(580, 80)">
            <path d="M0 0 Q15 30 10 70 Q5 110 20 150 Q35 190 25 230" fill="none" stroke="#fdcb6e" strokeWidth="5" strokeLinecap="round" opacity="0.5"/>
            <path d="M0 0 Q15 30 10 70 Q5 110 20 150 Q35 190 25 230" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" strokeDasharray="8,8"/>
            {/* Numbers on tape */}
            <text x="-8" y="5" fill="rgba(255,255,255,0.25)" fontSize="7" fontWeight="bold">1</text>
            <text x="5" y="40" fill="rgba(255,255,255,0.25)" fontSize="7" fontWeight="bold">2</text>
            <text x="2" y="85" fill="rgba(255,255,255,0.25)" fontSize="7" fontWeight="bold">3</text>
            <text x="18" y="125" fill="rgba(255,255,255,0.25)" fontSize="7" fontWeight="bold">4</text>
            <text x="32" y="168" fill="rgba(255,255,255,0.25)" fontSize="7" fontWeight="bold">5</text>
            <text x="20" y="210" fill="rgba(255,255,255,0.25)" fontSize="7" fontWeight="bold">6</text>
          </g>

          {/* === SCISSORS (on table) === */}
          <g transform="translate(500, 520) rotate(-20)" filter="url(#shadow1)">
            <ellipse cx="0" cy="25" rx="10" ry="16" fill="none" stroke="url(#metal)" strokeWidth="2.5"/>
            <ellipse cx="22" cy="25" rx="10" ry="16" fill="none" stroke="url(#metal)" strokeWidth="2.5"/>
            <line x1="5" y1="10" x2="17" y2="10" stroke="url(#metal)" strokeWidth="2.5" strokeLinecap="round"/>
            <circle cx="11" cy="10" r="2" fill="rgba(255,255,255,0.3)"/>
          </g>

          {/* === THREAD SPOOLS === */}
          <g transform="translate(620, 500)">
            <ellipse cx="12" cy="8" rx="12" ry="8" fill="url(#fabric5)" opacity="0.7"/>
            <rect x="0" y="8" width="24" height="35" fill="url(#fabric5)" opacity="0.65"/>
            <ellipse cx="12" cy="43" rx="12" ry="8" fill="#e84393" opacity="0.7"/>
            <path d="M3 15 Q12 20 21 15" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8"/>
            <path d="M3 22 Q12 27 21 22" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8"/>
            <path d="M3 29 Q12 34 21 29" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8"/>
          </g>
          <g transform="translate(650, 510)">
            <ellipse cx="10" cy="7" rx="10" ry="7" fill="url(#fabric3)" opacity="0.65"/>
            <rect x="0" y="7" width="20" height="30" fill="url(#fabric3)" opacity="0.6"/>
            <ellipse cx="10" cy="37" rx="10" ry="7" fill="#0984e3" opacity="0.65"/>
          </g>

          {/* === BUTTONS scattered === */}
          <g transform="translate(560, 560)">
            <circle cx="0" cy="0" r="8" fill="none" stroke="rgba(108,92,231,0.3)" strokeWidth="1.5"/>
            <circle cx="-3" cy="-3" r="1.5" fill="rgba(108,92,231,0.25)"/>
            <circle cx="3" cy="-3" r="1.5" fill="rgba(108,92,231,0.25)"/>
            <circle cx="-3" cy="3" r="1.5" fill="rgba(108,92,231,0.25)"/>
            <circle cx="3" cy="3" r="1.5" fill="rgba(108,92,231,0.25)"/>
          </g>
          <g transform="translate(590, 570)">
            <circle cx="0" cy="0" r="6" fill="none" stroke="rgba(0,206,201,0.3)" strokeWidth="1.5"/>
            <circle cx="-2" cy="-2" r="1.2" fill="rgba(0,206,201,0.25)"/>
            <circle cx="2" cy="-2" r="1.2" fill="rgba(0,206,201,0.25)"/>
            <circle cx="-2" cy="2" r="1.2" fill="rgba(0,206,201,0.25)"/>
            <circle cx="2" cy="2" r="1.2" fill="rgba(0,206,202,0.25)"/>
          </g>
          <g transform="translate(610, 555)">
            <circle cx="0" cy="0" r="5" fill="none" stroke="rgba(253,203,110,0.3)" strokeWidth="1"/>
            <circle cx="-1.5" cy="-1.5" r="1" fill="rgba(253,203,110,0.25)"/>
            <circle cx="1.5" cy="-1.5" r="1" fill="rgba(253,203,110,0.25)"/>
            <circle cx="-1.5" cy="1.5" r="1" fill="rgba(253,203,110,0.25)"/>
            <circle cx="1.5" cy="1.5" r="1" fill="rgba(253,203,110,0.25)"/>
          </g>

          {/* === PIN CUSHION === */}
          <g transform="translate(440, 530)">
            <ellipse cx="20" cy="15" rx="20" ry="15" fill="#d63031" opacity="0.4"/>
            <ellipse cx="20" cy="15" rx="20" ry="15" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
            {/* Pins */}
            <line x1="8" y1="3" x2="12" y2="10" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>
            <circle cx="8" cy="2" r="1.5" fill="rgba(255,255,255,0.3)"/>
            <line x1="20" y1="0" x2="20" y2="8" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>
            <circle cx="20" cy="-1" r="1.5" fill="rgba(255,255,255,0.3)"/>
            <line x1="32" y1="3" x2="28" y2="10" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>
            <circle cx="33" cy="2" r="1.5" fill="rgba(255,255,255,0.3)"/>
            <line x1="14" y1="5" x2="16" y2="12" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>
            <circle cx="13" cy="4" r="1.2" fill="rgba(255,255,255,0.3)"/>
          </g>

          {/* === NEEDLE & THREAD === */}
          <g transform="translate(530, 490) rotate(30)">
            <line x1="0" y1="0" x2="0" y2="45" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeLinecap="round"/>
            <ellipse cx="0" cy="-3" rx="2.5" ry="4" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1"/>
            <path d="M1 0 Q20 -25 10 -50 Q5 -60 -5 -50 Q-15 -25 -1 0" fill="none" stroke="rgba(108,92,231,0.25)" strokeWidth="0.8" strokeDasharray="3,3"/>
          </g>

          {/* === SMALL FABRIC SWATCHES on wall === */}
          <g transform="translate(650, 100)">
            <rect x="0" y="0" width="50" height="70" rx="3" fill="url(#fabric1)" opacity="0.25"/>
            <rect x="60" y="10" width="50" height="70" rx="3" fill="url(#fabric2)" opacity="0.2"/>
            <rect x="120" y="5" width="50" height="70" rx="3" fill="url(#fabric5)" opacity="0.22"/>
          </g>

          {/* Decorative subtle particles */}
          {[
            [120, 380, 1.5], [280, 420, 1], [450, 400, 1.8], [600, 350, 1.2],
            [750, 450, 1], [180, 500, 1.5], [350, 550, 1], [500, 580, 1.3],
            [680, 540, 1], [820, 380, 1.5], [90, 550, 1], [400, 460, 1.2],
            [730, 300, 1], [200, 250, 1.3], [550, 180, 1], [330, 320, 1.5],
            [470, 280, 1], [620, 420, 1.2], [150, 450, 1], [780, 500, 1.3],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="white" opacity={0.08 + (i % 5) * 0.02}>
              <animate attributeName="opacity" values={`${0.05 + (i%3)*0.02};${0.12 + (i%3)*0.02};${0.05 + (i%3)*0.02}`} dur={`${4 + i % 3}s`} repeatCount="indefinite"/>
            </circle>
          ))}
        </svg>

        {/* Animated circles */}
        <div style={{
          position: 'absolute', width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(108,92,231,0.2) 0%, transparent 70%)',
          top: '-100px', left: '-100px',
          animation: 'float1 8s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', width: 350, height: 350, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,206,201,0.15) 0%, transparent 70%)',
          bottom: '-50px', right: '-50px',
          animation: 'float2 6s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', width: 200, height: 200, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(253,121,168,0.12) 0%, transparent 70%)',
          top: '40%', right: '20%',
          animation: 'float3 10s ease-in-out infinite',
        }} />

        {/* Content */}
        <div style={{
          position: 'relative', zIndex: 2, textAlign: 'center', padding: 40,
          opacity: mounted ? 1 : 0, transform: mounted ? 'translateX(0)' : 'translateX(-30px)',
          transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
        }}>
          <div style={{
            width: 100, height: 100, borderRadius: 28,
            background: 'linear-gradient(135deg, #6c5ce7, #a29bfe, #fd79a8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 28px', fontSize: 44, color: 'white',
            boxShadow: '0 20px 60px rgba(108,92,231,0.4)',
            animation: 'pulse 3s ease-in-out infinite',
          }}>
            <BsShop />
          </div>
          <h1 style={{
            fontSize: 36, fontWeight: 800, margin: '0 0 8px',
            background: 'linear-gradient(135deg, #fff 0%, #a29bfe 50%, #fd79a8 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            lineHeight: 1.2,
          }}>GARMENTS POS</h1>
          <p style={{ fontSize: 14, color: '#7878aa', letterSpacing: 3, textTransform: 'uppercase', margin: '0 0 40px' }}>
            Smart Shop Management System
          </p>

          {/* Feature highlights */}
          <div style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
            {[
              { num: '12+', label: 'Products' },
              { num: '100+', label: 'Variants' },
              { num: '3', label: 'Reports' },
            ].map((item, i) => (
              <div key={i} style={{
                padding: '16px 20px', borderRadius: 14,
                background: 'rgba(108,92,231,0.1)', border: '1px solid rgba(108,92,231,0.15)',
                opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: `all 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${0.3 + i * 0.15}s`,
              }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#a29bfe' }}>{item.num}</div>
                <div style={{ fontSize: 11, color: '#6666aa', marginTop: 2 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        <style>{`
          @keyframes float1 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(30px,20px)} }
          @keyframes float2 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-20px,-30px)} }
          @keyframes float3 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(15px,-20px)} }
          @keyframes pulse { 0%,100%{box-shadow:0 20px 60px rgba(108,92,231,0.4)} 50%{box-shadow:0 20px 80px rgba(108,92,231,0.6)} }
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }
        `}</style>
      </div>

      {/* Right Panel - Login Form */}
      <div style={{
        width: 480, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(180deg, #0a0a23 0%, #12123a 100%)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Subtle grid pattern */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.03,
          backgroundImage: 'linear-gradient(rgba(108,92,231,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(108,92,231,0.5) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />

        <div style={{
          width: 360, position: 'relative', zIndex: 1,
          opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1) 0.2s',
        }}>

          {/* Welcome text */}
          <div style={{ marginBottom: 36 }}>
            <h2 style={{ fontSize: 26, fontWeight: 800, color: 'white', margin: '0 0 6px' }}>Welcome Back</h2>
            <p style={{ fontSize: 13, color: '#6666aa', margin: 0 }}>Sign in to manage your shop</p>
          </div>

          <form onSubmit={handleLogin}>
            {error && (
              <div style={{
                background: 'rgba(214,48,49,0.1)', border: '1px solid rgba(214,48,49,0.25)',
                borderRadius: 12, padding: '12px 16px', marginBottom: 20,
                fontSize: 13, color: '#ff7675', display: 'flex', alignItems: 'center', gap: 8,
                animation: 'shake 0.4s ease-in-out',
              }}>
                <span style={{ fontSize: 16 }}>&#9888;</span> {error}
              </div>
            )}

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#7878aa', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1.5 }}>Username</label>
              <div style={{ position: 'relative' }}>
                <BsPerson style={{
                  position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)',
                  fontSize: 17, color: focusedField === 'username' ? '#a29bfe' : '#5555aa',
                  transition: 'color 0.3s', zIndex: 1,
                }} />
                <input type="text" value={username} onChange={e => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  style={inputStyle('username')}
                  onFocus={() => setFocusedField('username')}
                  onBlur={() => setFocusedField(null)}
                />
              </div>
            </div>

            <div style={{ marginBottom: 32 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#7878aa', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1.5 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <BsLock style={{
                  position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)',
                  fontSize: 17, color: focusedField === 'password' ? '#a29bfe' : '#5555aa',
                  transition: 'color 0.3s', zIndex: 1,
                }} />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  style={{ ...inputStyle('password'), paddingRight: 48 }}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', color: '#5555aa', cursor: 'pointer',
                    fontSize: 17, padding: 4, zIndex: 1,
                  }}>
                  {showPassword ? <BsEyeSlash /> : <BsEye />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              style={{
                width: '100%', padding: '16px',
                background: loading ? '#5a4bd1' : 'linear-gradient(135deg, #6c5ce7, #a29bfe)',
                border: 'none', borderRadius: 14, color: 'white',
                fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: "'Inter', sans-serif",
                boxShadow: '0 8px 30px rgba(108,92,231,0.35)',
                transition: 'all 0.3s', letterSpacing: 0.5,
                transform: loading ? 'scale(0.98)' : 'scale(1)',
              }}
              onMouseEnter={e => { if (!loading) { e.target.style.transform = 'scale(1.02)'; e.target.style.boxShadow = '0 12px 40px rgba(108,92,231,0.5)'; } }}
              onMouseLeave={e => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 8px 30px rgba(108,92,231,0.35)'; }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          {/* Demo Accounts */}
          <div style={{
            marginTop: 32, padding: 20, borderRadius: 16,
            background: 'rgba(108,92,231,0.05)', border: '1px solid rgba(108,92,231,0.1)',
            opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)',
            transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.5s',
          }}>
            <div style={{ fontSize: 10, color: '#5555aa', textAlign: 'center', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 2, fontWeight: 600 }}>
              Quick Access
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { user: 'admin', pass: 'admin123', label: 'Admin', color: '#6c5ce7', bg: 'rgba(108,92,231,0.12)', icon: '🛡️' },
                { user: 'cashier', pass: 'cashier123', label: 'Cashier', color: '#00cec9', bg: 'rgba(0,206,201,0.12)', icon: '💰' },
                { user: 'manager', pass: 'manager123', label: 'Manager', color: '#fdcb6e', bg: 'rgba(253,203,110,0.12)', icon: '📊' },
              ].map((acc, i) => (
                <button key={i} type="button"
                  onClick={() => { setUsername(acc.user); setPassword(acc.pass); setFocusedField(null); }}
                  onMouseEnter={() => setDemoHover(i)}
                  onMouseLeave={() => setDemoHover(null)}
                  style={{
                    flex: 1, padding: '14px 8px', borderRadius: 12, cursor: 'pointer',
                    background: demoHover === i ? `${acc.color}22` : acc.bg,
                    border: `1.5px solid ${demoHover === i ? `${acc.color}66` : `${acc.color}15`}`,
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    fontFamily: "'Inter', sans-serif",
                    transform: demoHover === i ? 'translateY(-3px)' : 'translateY(0)',
                    boxShadow: demoHover === i ? `0 8px 25px ${acc.color}20` : 'none',
                  }}
                >
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{acc.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: acc.color, marginBottom: 2 }}>{acc.label}</div>
                  <div style={{ fontSize: 9, color: '#5555aa', fontFamily: 'monospace' }}>{acc.user}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <div style={{ fontSize: 11, color: '#333366' }}>
              Designed by <span style={{ color: '#6c5ce7', fontWeight: 600 }}>Codex Aure Solutions</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
