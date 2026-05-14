# QuestWalk – Game khám phá thành phố bằng cách đi bộ

**QuestWalk** là ứng dụng di động kết hợp gamification và GPS, khuyến khích người dùng khám phá các địa điểm xung quanh, check-in để nhận điểm, huy hiệu và cạnh tranh trên bảng xếp hạng. Ứng dụng hỗ trợ cả chế độ bản đồ 3D và chế độ AR (Camera) giúp trải nghiệm chân thực như Pokémon GO.

---

## 📱 Tính năng chính

- ✅ **Xác thực người dùng** – Đăng ký / đăng nhập bằng email/password (Firebase Auth, lưu trạng thái với AsyncStorage).
- 🗺️ **Bản đồ 3D** – Hiển thị các nhiệm vụ (quest) dưới dạng marker trên bản đồ, hỗ trợ xoay, nghiêng, zoom.
- 📷 **Chế độ AR Camera** – Bật camera, hiển thị marker nhiệm vụ theo hướng và khoảng cách thực tế (dùng cảm biến từ trường).
- 📍 **Check‑in bằng GPS** – Tính khoảng cách Haversine, chỉ cho phép check‑in trong bán kính 100m.
- 🎖️ **Huy hiệu & điểm thưởng** – Nhận huy hiệu khi hoàn đủ số lượng quest, điểm tích luỹ trên hồ sơ.
- 📊 **Bảng xếp hạng (Leaderboard)** – Sắp xếp người dùng theo điểm số giảm dần.
- 🛒 **Cửa hàng (mô phỏng)** – Mua vật phẩm ảo (huy hiệu, giao diện, boost điểm) – chỉ demo.
- 🔥 **Bản đồ nhiệt (Heatmap)** – Hiển thị các vị trí đã check‑in dưới dạng vòng tròn.
- 📜 **Lịch sử check‑in** – Danh sách chi tiết các lần hoàn thành nhiệm vụ.

---

## 🛠️ Công nghệ sử dụng

| Thành phần | Công nghệ / Thư viện |
|------------|----------------------|
| Framework | React Native (Expo SDK 50+) |
| Ngôn ngữ | JavaScript (ES6) |
| Xác thực & DB | Firebase Authentication + Firestore |
| Lưu trữ ảnh (chuẩn bị) | Firebase Storage |
| Bản đồ 3D | `expo-maps` (fallback `react-native-maps`) |
| AR Camera | `expo-camera` |
| Cảm biến (la bàn) | `expo-sensors` (Magnetometer) |
| Định vị GPS | `expo-location` |
| Âm thanh & rung | `expo-av`, `expo-haptics` |
| Điều hướng | `@react-navigation/native` + `@react-navigation/stack` |
| Giao diện | StyleSheet custom, `@expo/vector-icons` |

---

## ⚙️ Cài đặt và chạy ứng dụng

### 1. Yêu cầu môi trường
- Node.js (>= 16.x)
- Expo CLI (cài qua `npm install -g expo-cli` hoặc dùng `npx`)
- Điện thoại có cài **Expo Go** (Android/iOS) hoặc máy ảo Android/iOS.

### 2. Clone source code
```bash
git clone https://github.com/your-username/QuestWalk.git
cd QuestWalk