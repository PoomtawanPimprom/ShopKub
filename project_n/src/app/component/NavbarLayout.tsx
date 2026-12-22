import Navbar from "@/app/component/navbar";

/** Shared layout for every section that shows the main navbar above its page. */
export default function NavbarLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <section>
      <Navbar />
      {children}
    </section>
  );
}
