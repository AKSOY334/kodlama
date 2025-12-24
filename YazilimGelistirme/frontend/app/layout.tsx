import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "TaskApp - Görev Yönetimi",
  description: "Modern görev yönetim uygulaması",
  icons: {
    icon: '/icon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: 'linear-gradient(135deg, #1e293b 0%, #4c1d95 100%)',
                color: '#fff',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                borderRadius: '12px',
                boxShadow: '0 10px 40px rgba(168, 85, 247, 0.3)',
                fontWeight: '500',
              },
              success: {
                iconTheme: {
                  primary: '#22d3ee',
                  secondary: '#fff',
                },
                style: {
                  border: '1px solid rgba(34, 211, 238, 0.3)',
                },
              },
              error: {
                iconTheme: {
                  primary: '#f472b6',
                  secondary: '#fff',
                },
                style: {
                  border: '1px solid rgba(244, 114, 182, 0.3)',
                },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
