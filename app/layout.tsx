import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/src/shared/lib/SmoothScroll";
import { ScrollToTop } from "@/src/shared/lib/ScrollToTop";
import { ThemeScript } from "@/src/features/theme/ui/ThemeScript";

// Display: Fraunces — an expressive, high-contrast serif for editorial headings.
const display = Fraunces({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    style: ["normal", "italic"],
    variable: "--font-display",
    display: "swap",
});

// Body: Hanken Grotesk — a clean, warm grotesque (intentionally not Inter).
const body = Hanken_Grotesk({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-body",
    display: "swap",
});

export const metadata: Metadata = {
    title: {
        default: "NovaStore — Refined Essentials",
        template: "%s · NovaStore",
    },
    description:
        "A curated premium store of refined essentials — exceptional materials, thoughtful details, quiet confidence.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        // `suppressHydrationWarning`: ThemeScript sets the `dark` class on this element before
        // React hydrates, so the server's class list intentionally differs from the client's.
        <html
            lang="en"
            className={`${display.variable} ${body.variable}`}
            suppressHydrationWarning
        >
            <head>
                <ThemeScript />
            </head>
            <body className="antialiased">
                <SmoothScroll>
                    <ScrollToTop />
                    {children}
                </SmoothScroll>
            </body>
        </html>
    );
}
