import Link from "next/link";
import Logo, { LogoMark } from "./Logo";

interface AuthPageProps {
  title: string;
  description?: string;
  /** Welcome message next to the form, on computers only. */
  welcome: string;
  children: React.ReactNode;
}

/** Shared frame of the sign-in, sign-up and password reset pages. */
export default function AuthPage({
  title,
  description,
  welcome,
  children,
}: AuthPageProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col items-center justify-center gap-4 bg-primary p-12 text-white lg:flex">
        <LogoMark className="h-48 w-48" />
        <p className="max-w-md text-center text-2xl font-semibold">{welcome}</p>
      </div>
      <div className="mx-auto w-full max-w-md animate-appear px-4 py-8 sm:px-6 lg:self-center">
        <Link
          href="/"
          aria-label="ShopKub หน้าแรก"
          className="inline-flex min-h-[44px] items-center"
        >
          <Logo />
        </Link>
        <h1 className="mt-6 text-2xl font-bold sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-1 text-gray-600 dark:text-gray-400">{description}</p>
        )}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
