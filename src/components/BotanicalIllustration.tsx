import React from 'react';
import { getOfficialTeaById } from '../data/officialTeas';

interface BotanicalIllustrationProps {
  teaId: string;
  className?: string;
}

/**
 * Custom editorial botanical illustrations matching each official tea (01–05)
 * and each remaining protocol section (Juices, Baths, Gels, Foods, Exercises).
 */
export function BotanicalIllustration({ teaId, className = 'w-full h-full' }: BotanicalIllustrationProps) {
  switch (teaId) {
    // 01 — Rooibos Tea with Lemon
    case 'tea-01':
      return (
        <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
          <circle cx="110" cy="90" r="68" fill="#E8DCC0" fillOpacity="0.45" />
          <path d="M58 148C78 118 102 82 138 36" stroke="#7E4A24" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M75 124L52 108M75 124L60 98M85 109L112 102M85 109L108 90M98 92L74 78M98 92L82 65M114 71L142 64M114 71L136 52M126 54L104 42" stroke="#A65E2E" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M68 134L44 128M104 82L130 78M120 62L96 54" stroke="#C07C38" strokeWidth="1.3" strokeLinecap="round" />
          <g transform="translate(128, 114)">
            <circle cx="0" cy="0" r="34" fill="#D9AE42" fillOpacity="0.92" />
            <circle cx="0" cy="0" r="28" fill="#FAF5E8" />
            <circle cx="0" cy="0" r="24" fill="#EED479" />
            <path d="M0 -24V24M-24 0H24M-17 -17L17 17M17 -17L-17 17" stroke="#FAF5E8" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="3.5" fill="#FAF5E8" />
          </g>
          <path d="M68 48C68 48 56 64 56 72C56 78.6 61.4 84 68 84C74.6 84 80 78.6 80 72C80 64 68 48 68 48Z" fill="#D9AE42" fillOpacity="0.8" stroke="#8C651C" strokeWidth="1.2" />
          <path d="M63 72C63 75 65 77 68 78" stroke="#FAF5E8" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // 02 — Japanese Gotu Kola Tea
    case 'tea-02':
      return (
        <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
          <circle cx="110" cy="92" r="68" fill="#C9DDBE" fillOpacity="0.48" />
          <path d="M108 158C106 126 98 96 76 74" stroke="#1F6844" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M108 158C112 122 122 92 142 66" stroke="#123F29" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M108 158C108 130 109 102 108 62" stroke="#1F6844" strokeWidth="2" strokeLinecap="round" />
          <path d="M76 74C52 84 40 62 56 44C72 28 100 40 94 64C92 71 84 72 76 74Z" fill="#1F6844" fillOpacity="0.85" />
          <path d="M76 74L64 52M76 74L58 64M76 74L84 48" stroke="#E8F0DF" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
          <path d="M142 66C166 76 178 52 162 36C146 20 120 34 126 58C128 65 135 64 142 66Z" fill="#123F29" fillOpacity="0.9" />
          <path d="M142 66L154 44M142 66L160 56M142 66L134 42" stroke="#E8F0DF" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
          <path d="M108 62C90 64 82 40 100 28C118 16 136 38 122 56C118 62 112 62 108 62Z" fill="#2F7D55" fillOpacity="0.88" />
          <path d="M108 62L108 36M108 62L96 44M108 62L120 44" stroke="#E8F0DF" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
          <rect x="44" y="128" width="52" height="11" rx="5.5" transform="rotate(-12 44 128)" fill="#8B542E" />
          <circle cx="93" cy="123" r="5" fill="#C99263" stroke="#6E3F1E" strokeWidth="1.2" />
          <ellipse cx="148" cy="128" rx="22" ry="15" transform="rotate(14 148 128)" fill="#E9CFA0" stroke="#B68B4C" strokeWidth="1.4" />
          <ellipse cx="148" cy="128" rx="14" ry="9" transform="rotate(14 148 128)" fill="#F5E6C8" fillOpacity="0.7" />
        </svg>
      );

    // 03 — Lemon Balm and Mint Infusion
    case 'tea-03':
      return (
        <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
          <circle cx="110" cy="90" r="68" fill="#D4E5D2" fillOpacity="0.52" />
          <path d="M84 156C82 120 76 80 68 38" stroke="#1F6844" strokeWidth="2" strokeLinecap="round" />
          <path d="M77 120C54 114 46 98 62 92C72 88 78 106 77 120Z" fill="#2A7A51" />
          <path d="M77 116C98 108 108 92 94 86C84 82 78 102 77 116Z" fill="#1F6844" />
          <path d="M72 84C52 78 46 64 58 58C68 54 74 70 72 84Z" fill="#3C8D62" />
          <path d="M72 80C92 74 100 58 88 52C78 48 74 66 72 80Z" fill="#2A7A51" />
          <path d="M68 48C58 40 60 26 70 28C78 30 76 42 68 48Z" fill="#4BA072" />
          <path d="M132 156C136 122 142 84 152 44" stroke="#123F29" strokeWidth="2" strokeLinecap="round" />
          <path d="M137 122C112 118 104 98 122 90C134 86 140 106 137 122Z" fill="#5D8A57" />
          <path d="M139 118C164 114 176 96 158 86C146 80 140 102 139 118Z" fill="#467242" />
          <path d="M144 82C122 76 116 58 132 52C142 48 148 66 144 82Z" fill="#6F9B66" />
          <path d="M146 78C168 74 176 58 162 48C152 42 146 62 146 78Z" fill="#5D8A57" />
          <path d="M150 48C144 36 154 24 162 30C166 36 158 44 150 48Z" fill="#7EA974" />
          <circle cx="110" cy="40" r="4.5" fill="#D9AE42" fillOpacity="0.85" />
          <circle cx="101" cy="46" r="3" fill="#FAF5E8" stroke="#D9AE42" strokeWidth="1" />
          <circle cx="118" cy="48" r="2.8" fill="#FAF5E8" stroke="#D9AE42" strokeWidth="1" />
        </svg>
      );

    // 04 — Green Tea with Rutin and Hibiscus
    case 'tea-04':
      return (
        <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
          <circle cx="110" cy="90" r="68" fill="#EAD7D3" fillOpacity="0.52" />
          <path d="M52 140C68 106 86 78 108 54" stroke="#1F6844" strokeWidth="2" strokeLinecap="round" />
          <path d="M68 118C42 104 38 78 58 76C70 76 74 98 68 118Z" fill="#1F6844" fillOpacity="0.88" />
          <path d="M152 142C168 122 178 96 168 78C152 82 142 110 152 142Z" fill="#123F29" fillOpacity="0.82" />
          <path d="M164 68C178 54 184 36 172 30C160 32 156 50 164 68Z" fill="#2F7D55" fillOpacity="0.85" />
          <g transform="translate(114, 92)">
            <path d="M0 0C-18 -12 -24 -44 -2 -52C20 -44 16 -12 0 0Z" fill="#9E3B46" />
            <path d="M0 0C-22 -2 -44 -20 -36 -42C-16 -46 2 -18 0 0Z" transform="rotate(72)" fill="#8B323C" />
            <path d="M0 0C-20 -6 -42 -26 -30 -46C-10 -46 4 -18 0 0Z" transform="rotate(144)" fill="#A94650" />
            <path d="M0 0C-20 -6 -42 -26 -30 -46C-10 -46 4 -18 0 0Z" transform="rotate(216)" fill="#963641" />
            <path d="M0 0C-20 -6 -42 -26 -30 -46C-10 -46 4 -18 0 0Z" transform="rotate(288)" fill="#B15059" />
            <circle cx="0" cy="0" r="10" fill="#5F1C23" />
            <path d="M0 0L22 -26" stroke="#D9AE42" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="24" cy="-28" r="4" fill="#EBD072" />
            <circle cx="17" cy="-22" r="2.6" fill="#D9AE42" />
            <circle cx="26" cy="-21" r="2.4" fill="#D9AE42" />
            <circle cx="19" cy="-30" r="2.4" fill="#D9AE42" />
          </g>
        </svg>
      );

    // 05 — Red Vine Leaf Tea (Vitis vinifera)
    case 'tea-05':
      return (
        <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
          <circle cx="110" cy="90" r="68" fill="#E8D3CF" fillOpacity="0.5" />
          <path d="M62 152C52 134 38 118 48 100C58 84 36 72 44 58C50 48 64 56 58 66" stroke="#5A3E2B" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <g transform="translate(106, 94)">
            <path
              d="M0 44C-2 32 -14 26 -24 30C-34 22 -42 12 -38 -2C-48 -10 -46 -26 -30 -28C-30 -40 -16 -50 -6 -40C-2 -48 8 -54 12 -42C22 -50 34 -38 30 -26C44 -24 46 -8 34 0C38 14 28 24 18 30C12 28 4 32 0 44Z"
              fill="#7A2E35"
              fillOpacity="0.92"
            />
            <path
              d="M0 42V-36M0 16L-28 -16M0 16L26 -14M0 -2L-24 -24M0 -2L22 -24M0 24L-24 18M0 24L22 18"
              stroke="#EED9C8"
              strokeWidth="1.25"
              strokeLinecap="round"
              opacity="0.72"
            />
            <path d="M0 44L-10 62" stroke="#5A3E2B" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          <g transform="translate(154, 132) rotate(-18)">
            <path d="M-24 0A24 24 0 0 0 24 0Z" fill="#B84438" />
            <path d="M-20 -1A20 20 0 0 0 20 -1Z" fill="#F6ECD6" />
          </g>
          <path d="M150 48C164 40 178 48 172 62C166 74 152 68 158 58" stroke="#D17A28" strokeWidth="4.2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'other':
      return (
        <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
          <circle cx="110" cy="92" r="64" fill="#E8F0DF" fillOpacity="0.8" />
          <path d="M96 68C92 58 102 52 96 40" stroke="#1F6844" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
          <path d="M114 64C110 54 120 46 114 34" stroke="#D9AE42" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
          <path d="M68 82H152V114C152 135 134 148 110 148C86 148 68 135 68 114V82Z" fill="#123F29" />
          <path d="M152 92H164C172 92 176 98 176 105C176 112 172 118 164 118H152" stroke="#123F29" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="110" cy="82" rx="42" ry="8" fill="#1F6844" />
          <path d="M56 150H164" stroke="#D9AE42" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    default: {
      const recipe = getOfficialTeaById(teaId);
      const accent = recipe?.palette.accent || '#1F6844';
      switch (recipe?.section) {
        case 'Juices and Shots':
          return (
            <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
              <circle cx="110" cy="90" r="64" fill="#FFFFFF" fillOpacity="0.45" />
              {/* Tall glass silhouette */}
              <path d="M84 52H136L128 144H92L84 52Z" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M87 82H133L127 142H93L87 82Z" fill={accent} fillOpacity="0.72" />
              {/* Citrus slice & mint leaf */}
              <circle cx="136" cy="52" r="18" fill="#D9AE42" fillOpacity="0.9" />
              <circle cx="136" cy="52" r="13" fill="#FAF5E8" />
              <path d="M136 39V65M123 52H149" stroke="#D9AE42" strokeWidth="1.6" />
              <path d="M86 52C70 36 82 22 98 34C102 38 96 48 86 52Z" fill="#1F6844" />
              <path d="M108 30L100 132" stroke="#FAF5E8" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
            </svg>
          );

        case 'Baths and Soaks':
          return (
            <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
              <circle cx="110" cy="90" r="64" fill="#FFFFFF" fillOpacity="0.45" />
              {/* Soaking basin */}
              <path d="M46 96H174L160 144H60L46 96Z" fill={accent} fillOpacity="0.85" />
              <ellipse cx="110" cy="96" rx="64" ry="12" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="2" />
              {/* Ripples & steam */}
              <ellipse cx="110" cy="96" rx="38" ry="6" stroke="#FAF5E8" strokeWidth="1.6" opacity="0.8" />
              <path d="M90 76C86 64 96 56 90 42" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
              <path d="M112 72C108 60 118 52 112 36" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
              <path d="M134 76C130 64 140 56 134 44" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
              {/* Rosemary sprig accent */}
              <path d="M62 84L86 60M68 78L64 66M74 72L86 74" stroke="#1F6844" strokeWidth="2" strokeLinecap="round" />
            </svg>
          );

        case 'Homemade Gels and Balms':
          return (
            <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
              <circle cx="110" cy="90" r="64" fill="#FFFFFF" fillOpacity="0.45" />
              {/* Apothecary balm jar */}
              <rect x="74" y="72" width="72" height="72" rx="18" fill={accent} fillOpacity="0.82" />
              <rect x="68" y="54" width="84" height="20" rx="8" fill="#123F29" />
              <rect x="86" y="92" width="48" height="32" rx="6" fill="#FAF5E8" fillOpacity="0.92" />
              <path d="M96 106H124M100 114H120" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
              {/* Botanical drop */}
              <path d="M162 46C162 46 150 62 150 70C150 76.6 155.4 82 162 82C168.6 82 174 76.6 174 70C174 62 162 46 162 46Z" fill="#D9AE42" fillOpacity="0.85" />
            </svg>
          );

        case 'Foods and Functional Recipes':
          return (
            <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
              <circle cx="110" cy="90" r="64" fill="#FFFFFF" fillOpacity="0.45" />
              {/* Ceramic bowl */}
              <path d="M50 92H170C166 130 142 148 110 148C78 148 54 130 50 92Z" fill={accent} fillOpacity="0.88" />
              <ellipse cx="110" cy="92" rx="60" ry="14" fill="#FAF5E8" stroke={accent} strokeWidth="2" />
              {/* Botanical garnish inside bowl */}
              <path d="M84 90C80 72 96 64 106 84C108 88 94 94 84 90Z" fill="#1F6844" />
              <path d="M112 88C118 68 138 68 136 86C134 92 118 94 112 88Z" fill="#2E7D55" />
              <circle cx="106" cy="88" r="7" fill="#D9AE42" />
              <circle cx="122" cy="92" r="5" fill="#C46A34" />
            </svg>
          );

        case 'Self-Massage and Exercises':
          return (
            <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
              <circle cx="110" cy="90" r="64" fill="#FFFFFF" fillOpacity="0.45" />
              {/* Rhythmic movement & balance arcs */}
              <path d="M62 128C78 96 96 68 122 54C144 42 162 56 154 78" stroke={accent} strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path d="M74 142C98 118 122 104 156 102" stroke="#1F6844" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              <circle cx="144" cy="48" r="10" fill="#D9AE42" fillOpacity="0.9" />
              <path d="M56 146H164" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.35" />
              {/* Upward circulation arrow accent */}
              <path d="M98 126L114 96M114 96L102 98M114 96L118 108" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          );

        default:
          return (
            <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
              <circle cx="110" cy="92" r="64" fill="#E8F0DF" fillOpacity="0.8" />
              <path d="M68 82H152V114C152 135 134 148 110 148C86 148 68 135 68 114V82Z" fill="#123F29" />
              <path d="M152 92H164C172 92 176 98 176 105C176 112 172 118 164 118H152" stroke="#123F29" strokeWidth="4.5" strokeLinecap="round" />
              <ellipse cx="110" cy="82" rx="42" ry="8" fill="#1F6844" />
            </svg>
          );
      }
    }
  }
}
