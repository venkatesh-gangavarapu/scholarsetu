import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ScholarSetu — First-Gen Scholarship Application Co-Pilot (India NSP)",
  description:
    "Mobile-first scholarship application co-pilot for first-generation Indian students. Deterministic National Scholarship Portal (NSP) rule-by-rule eligibility checks, zero-PII rejection pre-flight, and multilingual parent voice & WhatsApp guides powered by AWS Amplify Gen 3.",
  icons: {
    icon: "/scholarsetu-mark.svg",
  },
  openGraph: {
    title: "ScholarSetu — First-Gen Scholarship Application Co-Pilot",
    description:
      "Explainable NSP eligibility rules linked to official guidelines, zero-PII rejection pre-flight checks, and Hindi/English parent voice guides via AWS Amplify Gen 3, Bedrock, and Polly.",
    type: "website",
    locale: "en_IN",
    siteName: "ScholarSetu",
  },
  keywords: [
    "National Scholarship Portal",
    "NSP scholarship eligibility",
    "first-generation students India",
    "AICTE Pragati",
    "PM-USP CSSS",
    "AWS Amplify",
    "ScholarSetu",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-screen bg-[#faf8f3] text-[#17211f] antialiased">
        {children}
      </body>
    </html>
  );
}
