import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/components/ui/Toast';
import { AppShell } from '@/components/layout/AppShell';

const fontSans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'SkillBridge AI — Verified Engineering Talent Marketplace',
    template: '%s | SkillBridge AI',
  },
  description:
    'Skills you can prove, not just claim. GitHub repository evidence verification, deterministic job matching, and grounded career guidance.',
  openGraph: {
    title: 'SkillBridge AI — Verified Engineering Talent Marketplace',
    description:
      'Verify engineering skills directly from GitHub repositories, compute deterministic job compatibility scores, and get grounded career guidance.',
    type: 'website',
    siteName: 'SkillBridge AI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SkillBridge AI — Verified Engineering Talent Marketplace',
    description:
      'Skills you can prove, not just claim. GitHub repository evidence verification and deterministic job matching.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${fontSans.variable} ${fontMono.variable}`}>
      <body className="min-h-screen bg-base text-ink-primary font-sans antialiased selection:bg-accent-cyan/30 selection:text-ink-primary">
        <div className="pointer-events-none fixed inset-0 z-[1] grain-overlay" aria-hidden="true" />
        <ThemeProvider>
          <ToastProvider>
            <AppProvider>
              <div className="relative z-10">
                <AppShell>{children}</AppShell>
              </div>
            </AppProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
