import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/app/components/ui/toaster";
import NavigationRetry from "./component/NavigationRetry";
import SessionProvider from "./component/SessionProvider";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { ThemeProvider } from "./component/ThemeProvider";
import { CartProvider } from "@/app/context/cartContext";
import { UserProvider } from "./context/userContext";

export const metadata: Metadata = {
  title: "ShopKub",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getServerSession(authOptions);
  return (
    <html lang="th" suppressHydrationWarning>
      {/* <body className={inter.className}> */}
      <body className="font-noto">
        <main>
          <SessionProvider session={session}>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <UserProvider>
                <CartProvider>{children}</CartProvider>
              </UserProvider>
            </ThemeProvider>
          </SessionProvider>
        </main>
        <Toaster />
        <NavigationRetry />
      </body>
    </html>
  );
}
