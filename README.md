# 🔥 Firebase Phone OTP Authentication Demo

Dự án Demo hướng dẫn tích hợp **Firebase Phone Authentication** (Xác thực Số điện thoại) với Frontend (HTML + Client SDK) và Backend (Node.js + Admin SDK).

_Đặc biệt: Demo này sử dụng **Invisible reCAPTCHA** nhằm tối ưu hóa trải nghiệm người dùng (UX) tuyệt đối._

---

## 🏗 Kiến trúc (Logic Flow)

Hệ thống được chia là 2 cực riêng biệt tuân thủ mô hình bảo mật chuẩn:

1. **Frontend (`index.html`):**
   - Hứng tương tác của người dùng (Nhập SĐT).
   - Tự động đánh giá BOT qua vòng gửi xe reCAPTCHA ngầm và gọi API SMS lên đài của Google.
   - Nhận lại OTP từ Google và cấp Thẻ chứng chỉ số (`idToken`).
2. **Backend (`server.js`):**
   - Đóng vai trò là cái "Cổng bảo vệ" Database Server.
   - Không chạy bất cứ hàm gửi SMS nào cả. Nhiệm vụ duy nhất là đón `idToken` từ Frontend, đối chiếu giải mã Chữ ký bằng **Service Account Key**. Nếu chữ ký thật -> Bóc tách Số điện thoại.

_(Chi tiết xem luồng sơ đồ Flowchart trong báo cáo Markdown đính kèm riêng)_.

---

## 💻 Cài đặt & Chạy bộ (Local)

### Bước 1: Chuẩn bị biến môi trường của Firebase

Bạn cần phải tạo một Project trên Firebase Console (Và bật Authentication -> Quản lý Phone).

1. Lấy thông số Cấu hình Client (API Key, Domain...) từ Console, dán đè vào biến `firebaseConfig` nằm trong file `index.html`.
2. Tạo Private Key cho máy chủ: Vào Cài đặt Dự án -> Thẻ **Service Accounts** -> Generate New Private Key -> Tải về máy.
3. Đổi tên file vừa tải thành `serviceAccountKey.json` và vứt chung vào thư mục gốc của project này (Ngang hàng file `server.js`).

> ⚠️ File `.gitignore` mặc định đã **GẮN CHẶN XÓA** `serviceAccountKey.json`. Không ĐƯỢC PHÉP `git push` hay lưu lộ thiên file này lên Github.

### Bước 2: Cài đặt thư viện Nodejs

Terminal:

```bash
npm install
# Hoặc: yarn / bun install
```

### Bước 3: Khởi chạy

```bash
node server.js
# Hoặc: bun run server.js
```

Terminal sẽ hiển thị màn hình:

```txt
✅ Đã load Service Account rực sáng! Sẵn sàng Verify Phone.
🚀 Server backend Node.js đang chạy tại http://localhost:8000
```

### Bước 4: Test luồng Frontend

1. Truy cập: `http://localhost:8000/index.html`
2. Nhập số Điện Thoại (ví dụ `098xxxxxxx`) ở ô Input và bấm **Gửi OTP (Invisible)**.
   _(Lưu ý: Nếu xài bản Miễn phí Spark của Firebase, bạn phải dùng Danh sách Số Điện thoại Test đã chỉ định gắn sẵn trên Console)_.
3. Nhập mã 6 OTP hiện về điện thoại -> Nhận kết quả Báo Backend.

---

## 🛡 Tính năng Security nổi bật trong đây:

- **Validate SĐT Auto:** Đã chèn Regex bắt chính xác đầu số nhà mạng chuẩn Viễn Thông Việt Nam (`^0(3|5|7|8|9)[0-9]{8}$`) giảm thiểu Spam. Tự động ép form `+84` E.164.
- **Invisible reCAPTCHA:** Tách riêng hẳn một cục chặn bot nhưng không hiện bảng "I'm not a robot" cho đến khi Google nghi ngờ hành vi Click.
- **Demo-Bypass (Cứu hộ)**: Nếu giả sử người nào Clone bộ Repos về máy nhưng quên điền file `serviceAccountKey.json`? Backend đã viết sẵn 1 khối Try Catch cực mạnh bọc ngoài lớp Auth `admin.app().options.credential`. Nếu thiếu Key nó sẽ bỏ qua lỗi chết App `500` và Pass Verify tạm thời để coi luồng Frontend.
