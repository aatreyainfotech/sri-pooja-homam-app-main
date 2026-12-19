// @ts-nocheck
import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en" style={{ height: "100%" }}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <title>Sri Pooja Homam - Book Poojas, Homams & Live Darshan</title>
        <meta
          name="description"
          content="Sri Pooja Homam - India's trusted platform to book sacred poojas, homams, live temple darshan and temple accommodation with verified pujaris."
        />
        <meta name="theme-color" content="#7A2424" />
        <link rel="icon" href="/img/icon.png" />
        <link rel="apple-touch-icon" href="/img/icon.png" />

        {/* Open Graph — link previews (WhatsApp / Facebook / LinkedIn) */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Sri Pooja Homam" />
        <meta property="og:title" content="Sri Pooja Homam - Book Poojas, Homams & Live Darshan" />
        <meta
          property="og:description"
          content="India's trusted platform to book sacred poojas, homams, live temple darshan and temple accommodation with verified pujaris."
        />
        <meta property="og:url" content="https://sri.aatreya.org/" />
        <meta property="og:image" content="https://sri.aatreya.org/img/og.png" />

        {/* Twitter card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Sri Pooja Homam - Book Poojas, Homams & Live Darshan" />
        <meta
          name="twitter:description"
          content="India's trusted platform to book sacred poojas, homams, live temple darshan and temple accommodation with verified pujaris."
        />
        <meta name="twitter:image" content="https://sri.aatreya.org/img/og.png" />

        <link rel="canonical" href="https://sri.aatreya.org/" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&family=Noto+Serif+Telugu:wght@500;700&family=Noto+Sans+Devanagari:wght@400;600&family=Noto+Sans+Tamil:wght@400;600&family=Noto+Sans+Kannada:wght@400;600&family=Noto+Sans+Malayalam:wght@400;600&family=Noto+Sans+Bengali:wght@400;600&family=Playfair+Display:wght@600;700;800&display=swap"
        />

        <ScrollViewStyleReset />
        <script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
        {/* Text fields: highlight the field's own rounded box when typing (not a square browser outline) */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){var T=/^(INPUT|TEXTAREA|SELECT)$/,SKIP=/^(checkbox|radio|range|file|button|submit|color|hidden)$/;function bw(el){var c=getComputedStyle(el);return (parseFloat(c.borderTopWidth)||0)+(parseFloat(c.borderBottomWidth)||0);}document.addEventListener('focusin',function(e){var t=e.target;if(!t||!T.test(t.tagName)||SKIP.test(t.type||'')||getComputedStyle(t).opacity==='0')return;var el=t;if(!bw(t)&&t.parentElement)el=t.parentElement;el.classList.add('sph-focus');t.__sphF=el;},true);document.addEventListener('focusout',function(e){var t=e.target;if(t&&t.__sphF){t.__sphF.classList.remove('sph-focus');t.__sphF=null;}},true);})();" }} />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              @font-face { font-family: 'SPH Rupee'; src: local('Segoe UI'), local('SegoeUI'), local('Roboto'), local('Helvetica Neue'), local('Arial'); unicode-range: U+20B9; font-weight: 100 900; }
              html [dir="auto"], html input, html textarea, html select, html button { font-family: 'SPH Rupee', 'DM Sans', 'Noto Serif Telugu', system-ui, -apple-system, 'Segoe UI', sans-serif; }
              html { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
              body { background: #FFF9EF; }
              :focus-visible { outline: 2px solid #D4A64A; outline-offset: 2px; }
              input:focus, textarea:focus, select:focus { outline: none !important; }
              .sph-focus { border-color: #C9A24A !important; box-shadow: 0 0 0 3px rgba(212,166,74,0.25) !important; transition: box-shadow .15s ease, border-color .15s ease; }
              [data-sph-scroll] { scroll-behavior: smooth; }
              .sph-lift { transition: transform .22s ease, box-shadow .22s ease; }
              .sph-lift:hover { transform: translateY(-4px); box-shadow: 0 18px 40px rgba(91,23,23,0.16) !important; }
              .sph-zoom img, .sph-zoom [style*="background-image"] { transition: transform .5s ease; }
              .sph-zoom:hover img, .sph-zoom:hover [style*="background-image"] { transform: scale(1.05); }
              @keyframes sph-fade-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
              .sph-fade-up { animation: sph-fade-up .6s ease both; }
              input.sph-date { position: relative; }
              input.sph-date::-webkit-calendar-picker-indicator { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
              @keyframes sph-shimmer { 0% { background-position: -400px 0; } 100% { background-position: 400px 0; } }
              .sph-skel { background-image: linear-gradient(90deg, rgba(255,255,255,0) 0, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%); background-size: 400px 100%; background-repeat: no-repeat; animation: sph-shimmer 1.3s linear infinite; }
              @keyframes sph-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
              .sph-hero-img { width: 100%; max-width: 470px; max-height: 470px; object-fit: contain; position: relative; z-index: 2; filter: drop-shadow(0 24px 50px rgba(0,0,0,0.5)); animation: sph-float 5s ease-in-out infinite; }
              .sph-hero-kalash { position: absolute; left: 2%; bottom: 0; width: 120px; z-index: 3; filter: drop-shadow(0 10px 22px rgba(0,0,0,0.45)); animation: sph-float 4s ease-in-out infinite .8s; }
              .sph-hero-halo { position: absolute; width: 420px; height: 420px; border-radius: 50%; top: 50%; left: 50%; transform: translate(-50%,-50%); z-index: 1; background: radial-gradient(circle, rgba(230,162,60,0.35) 0%, rgba(212,166,74,0.12) 45%, transparent 70%); border: 1px solid rgba(212,166,74,0.25); box-shadow: 0 0 0 28px rgba(212,166,74,0.05), 0 0 0 56px rgba(212,166,74,0.035); }
              @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }
              body > div:first-child { position: fixed !important; top: 0; left: 0; right: 0; bottom: 0; display: flex !important; flex-direction: column !important; }
              [role="tablist"] [role="tab"] * { overflow: visible !important; }
              [role="heading"], [role="heading"] * { overflow: visible !important; }
              * { scrollbar-width: none !important; -ms-overflow-style: none !important; }
              *::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }
            `,
          }}
        />
      </head>
      <body
        style={{
          margin: 0,
          height: "100%",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </body>
    </html>
  );
}
