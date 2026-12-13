import "./style.css";
export const metadata = {
  title: "Pulse",
  description:
    "Track a sample fortnight of sales. Record a sale on the final day and compare plan totals over 7 or 14 days. The timeline is fixed for reproducible demos.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
