import { CircleHelp, Cloud } from 'lucide-react'

export function ConfigurationScreen() {
  return (
    <main className="auth-page">
      <section className="auth-card config-card">
        <div className="brand-mark"><Cloud size={22} /></div>
        <span className="eyebrow">CẦN CẤU HÌNH SUPABASE</span>
        <h1>Kết nối không gian dữ liệu.</h1>
        <p>Thêm thông tin Supabase vào biến môi trường để bật đăng nhập và đồng bộ dữ liệu.</p>
        <ol className="setup-steps">
          <li>Tạo dự án Supabase và chạy <code>supabase/migrations/20261216000000_initial_schema.sql</code>.</li>
          <li>Thêm email của bạn vào bảng <code>allowed_users</code> rồi mời tài khoản đó trong Supabase Auth.</li>
          <li>Đặt <code>VITE_SUPABASE_URL</code> và <code>VITE_SUPABASE_ANON_KEY</code> trong <code>.env</code>.</li>
        </ol>
        <div className="config-callout">
          <CircleHelp size={17} />
          <span>Không có dữ liệu nhạy cảm nào được lưu vào mã nguồn. Xem <strong>README.md</strong> để biết các bước cấu hình và triển khai.</span>
        </div>
      </section>
    </main>
  )
}
