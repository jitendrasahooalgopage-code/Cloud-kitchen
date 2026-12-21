import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/manrope/index.css";
import "./globals.css";
export const metadata = {
  title: "Flame & Fork | Cloud Kitchen",
  description:
    "Explore five signature dishes from our Mumbai cloud kitchen in an interactive cooking story.",
  icons: { icon: "/fire.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
