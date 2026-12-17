# Thảnh Thơi — Quản lý lịch trình & tài chính cá nhân

Ứng dụng React, TypeScript và Vite để quản lý lịch trình, việc cần làm và thu chi cá nhân. Dữ liệu được lưu trên Supabase; Supabase Auth xác thực bằng email và mật khẩu. Giao diện hỗ trợ ngày/tuần/tháng, điện thoại và máy tính.

## Chạy ứng dụng

Yêu cầu Node.js 20.19+ hoặc 22.12+.

```sh
npm install
cp .env.example .env
npm run dev
```

Điền URL và publishable/anon key của dự án Supabase vào `.env` trước khi đăng nhập. Không đưa service-role key vào frontend hoặc Git.

## Cấu hình Supabase (một lần)

1. Tạo một dự án Supabase.
2. Trong SQL Editor, chạy nội dung `supabase/migrations/20261216000000_initial_schema.sql`.
3. Chạy tiếp `supabase/migrations/20261217000000_expire_past_events.sql` để tự động xóa lịch trình đã qua hơn 10 ngày.
   Migration này dọn các lịch cũ ngay khi chạy, sau đó chạy hằng ngày lúc 01:00 giờ Việt Nam. Chỉ dữ liệu trong bảng `events` bị xóa; giao dịch thu chi không bị ảnh hưởng.
4. Thêm duy nhất email cá nhân vào allowlist:

   ```sql
   insert into public.allowed_users (email) values ('ban@example.com');
   ```

5. Trong **Authentication → Users**, tạo tài khoản với email allowlist và đặt mật khẩu. Với tài khoản đã tồn tại, cập nhật/đặt mật khẩu trong Supabase Auth. Tắt **Allow new users to sign up**; chỉ tài khoản đã tạo và nằm trong allowlist mới dùng được.
6. Đăng nhập trong ứng dụng bằng email và mật khẩu vừa tạo.
7. Sao chép Project URL và publishable/anon key từ **Project Settings → API** vào `.env`:

   ```dotenv
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   ```

Allowlist được kiểm tra trong Row Level Security của PostgreSQL. Mỗi bản ghi còn bị giới hạn theo `auth.uid()`, vì vậy tài khoản khác không đọc/ghi được dữ liệu cá nhân kể cả khi gọi API trực tiếp. Không bao giờ dùng `service_role` key trong ứng dụng trình duyệt.

Phiên đăng nhập được lưu trên thiết bị và tự đăng xuất sau 30 ngày kể từ lần đăng nhập gần nhất.

## Chức năng

- Tổng quan lịch hôm nay, tiến độ việc đã hoàn thành và sự kiện trong 7 ngày tiếp theo.
- Tạo, sửa, xóa, đánh dấu hoàn thành lịch trình; phân loại Công việc/Cá nhân/Học tập/Sức khỏe và mức độ ưu tiên.
- Lịch ngày, tuần, tháng; chọn ngày để xem lịch trình.
- Ghi khoản thu/chi, danh mục, ngày và ghi chú; lọc lịch sử theo tháng.
- Tự tính tổng thu, tổng chi, tiền tiết kiệm, tỷ lệ tiết kiệm; cảnh báo khi chi vượt thu.
- Biểu đồ cơ cấu chi tiêu theo danh mục.

## Cấu trúc mã nguồn

- `src/features/`: màn hình và thành phần theo nghiệp vụ (đăng nhập, lịch, tổng quan, tài chính).
- `src/components/`: thành phần giao diện dùng chung.
- `src/services/`: lớp gọi Supabase Auth và CRUD cho lịch trình/giao dịch.
- `src/hooks/`: trạng thái đăng nhập, tải dữ liệu và tính tổng tài chính.
- `src/types/`, `src/constants.ts`, `src/utils/`: kiểu dữ liệu, cấu hình dùng chung và hàm định dạng.
- `src/lib/supabase.ts`: khởi tạo Supabase client ở frontend.
- `supabase/migrations/`: schema và Row Level Security chạy trên backend Supabase.

Ứng dụng không có server Node riêng: Netlify phục vụ frontend tĩnh, còn Supabase đảm nhiệm Auth, PostgreSQL và phân quyền dữ liệu. Các truy vấn frontend đi qua `src/services/`; quyền truy cập được cưỡng chế ở backend bằng RLS.

## Kiểm tra và build

```sh
npm run lint
npm run build
npm run preview
```

## Deploy Netlify

Kết nối repository với Netlify. `netlify.toml` đã khai báo lệnh build `npm run build`, thư mục publish `dist` và SPA redirect. Thêm `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` tại **Site configuration → Environment variables**, sau đó deploy. `public/_redirects` cũng chứa SPA fallback.
