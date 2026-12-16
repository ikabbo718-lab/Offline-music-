@import "tailwindcss";

:root {
  color-scheme: dark;
  --hm-bg: #0A0B0E;
  --hm-surface: #13151B;
  --hm-elevated: #1C1F28;
  --hm-interactive: #262A36;
  --hm-border: #232733;
  --hm-accent: #F59E0B;
}

/* The YouTube iframe fills its 16:9 box. */
#yt-mount iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

:focus-visible {
  outline: 2px solid #F59E0B;
  outline-offset: 2px;
}

/* Smooth GPU-only page entrance */
@keyframes hm-page-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hm-page-enter {
  animation: hm-page-in 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* Favorite heart pop */
@keyframes hm-fav-pop {
  0% { transform: scale(1); }
  50% { transform: scale(1.24); }
  100% { transform: scale(1); }
}

.hm-fav-pop {
  animation: hm-fav-pop 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* Artwork subtle entrance on track change */
@keyframes hm-art-in {
  from {
    opacity: 0;
    transform: scale(0.96);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.hm-art-in {
  animation: hm-art-in 220ms ease-out both;
}

/* Tactile button & row press */
.hm-press {
  transition: transform 90ms ease-out, background-color 150ms ease-out, color 150ms ease-out;
}
.hm-press:active:not(:disabled) {
  transform: scale(0.95);
}

/* Custom lightweight range slider */
input[type="range"].hm-range {
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
}
input[type="range"].hm-range::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 9999px;
  background: #262A36;
}
input[type="range"].hm-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  height: 14px;
  width: 14px;
  margin-top: -5px;
  border-radius: 9999px;
  background: #F59E0B;
  transition: transform 100ms ease-out;
}
input[type="range"].hm-range:active::-webkit-slider-thumb {
  transform: scale(1.2);
}
input[type="range"].hm-range:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition: none !important;
    animation: none !important;
  }
}
