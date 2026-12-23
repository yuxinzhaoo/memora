import "./style.css";
export const metadata = { title: "Memora · 个人记忆库" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
