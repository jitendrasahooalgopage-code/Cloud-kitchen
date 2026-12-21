import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/manrope/index.css";
import "./globals.css";
import { assetPath } from "../asset-path";
export const metadata = {
  title: "Flame & Fork | Cloud Kitchen",
  description:
    "Explore five signature dishes from our Mumbai cloud kitchen in an interactive cooking story.",
  icons: { icon: assetPath("/fire.svg") },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        style={
          { "--fire-icon": `url("${assetPath("/fire.svg")}")` } as React.CSSProperties
        }
      >
        {children}
      </body>
    </html>
  );
}
