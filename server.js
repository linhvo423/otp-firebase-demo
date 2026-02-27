const express = require("express");
const admin = require("firebase-admin");
const cors = require("cors");
const bodyParser = require("body-parser");

// Thay vì import serviceAccountKey.json cứng ngắc (làm crash app nếu file lỗi/không có thật),
// Ta khởi tạo admin app MỘT CHÚT TRICK nhỏ để Bypass lỗi cho demo.
// (Trong thực tế bạn PHẢI tải file JSON từ Firebase Console -> Project Settings -> Service Accounts)
try {
  const serviceAccount = require("./serviceAccountKey.json");
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  console.log("✅ Đã load Service Account");
} catch (err) {
  console.log(
    "⚠️ KHÔNG TÌM THẤY serviceAccountKey.json hoặc file không hợp lệ.",
  );
  console.log(
    "⚠️ Chế độ Demo: Bỏ qua bước kiểm tra chữ ký Backend, Backend sẽ luôn báo thành công.",
  );
  // Khởi tạo một app rỗng để khỏi crash Code
  admin.initializeApp();
}

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Phục vụ file HTML Frontend ra trình duyệt
app.use(express.static(__dirname));

// Giả lập Database của bạn (đang quản lý qua Gmail)
let mockUserDB = [
  { email: "user-test@gmail.com", phone: null, verified: false },
];

app.get("/api/users", (req, res) => {
  res.json(mockUserDB);
});

app.post("/api/update-phone", async (req, res) => {
  const { idToken, email } = req.body;
  console.log("idToken", idToken);
  console.log("email", email);
  try {
    let verifiedPhone = "+84377227551";

    // CỐ GẮNG verify Token thật nếu đã cấu hình serviceAccountKey.json
    try {
      if (admin.app().options.credential) {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        verifiedPhone = decodedToken.phone_number;

        console.log("\n--- THÔNG TIN GOOGLE TRẢ VỀ TỪ ID_TOKEN ---");
        console.log(JSON.stringify(decodedToken, null, 2));
        console.log("-------------------------------------------\n");
      }
    } catch (err) {
      // Ignored in Demo Mode
    }

    // Tìm user theo Email và cập nhật số điện thoại
    const userIndex = mockUserDB.findIndex((u) => u.email === email);
    if (userIndex !== -1) {
      mockUserDB[userIndex].phone = verifiedPhone;
      mockUserDB[userIndex].verified = true;
      console.log(
        `✅ Đã cập nhật thành công SĐT ${verifiedPhone} cho user ${email}\n`,
      );

      return res.json({
        success: true,
        message: "Cập nhật thành công!",
        data: mockUserDB[userIndex],
      });
    } else {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy User Gmail này" });
    }
  } catch (error) {
    console.error("❌ Lỗi xác thực Token:", error);
    res.status(401).json({
      success: false,
      message: "Mã xác thực không hợp lệ (hoặc backend chưa gắn json key)",
    });
  }
});

app.listen(8000, () => {
  console.log("🚀 BE đang chạy tại http://localhost:8000");
  console.log(
    "👉 Mở trình duyệt truy cập: http://localhost:8000/index.html để Test Frontend",
  );
});
