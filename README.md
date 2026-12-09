# BCCV Lino – Báo cáo công việc hằng ngày

Ứng dụng máy tính (Windows) để nhân viên Lino Edu làm báo cáo công việc (BCCV): tick đầu mục có sẵn, chỉ điền số và tên. Bấm **Gửi báo cáo + sao chép** thì:

1. Báo cáo được sao chép đúng mẫu BCCV, dán thẳng vào nhóm Zalo.
2. Số liệu được ghi vào Google Sheet **Tổng hợp BCCV** (thư mục *Tổng hợp báo cáo* trên Drive của quản lý), để đo hiệu suất từng nhân viên.

## Tải và cài (cho nhân viên)

1. Vào trang [Releases](https://github.com/dvhoangtb-sketch/lino-bccv/releases/latest), tải file `BCCV-Lino-Setup-x.y.z.exe`.
2. Mở file. Nếu Windows hiện "Windows protected your PC", bấm **More info** rồi **Run anyway** (ứng dụng chưa mua chữ ký số nên Windows cảnh báo).
3. Ứng dụng tự cài và tạo biểu tượng **Báo cáo Lino** ngoài màn hình.
4. Lần đầu mở: điền **Tên nhân viên** ở đầu trang. Bấm **Cài đặt kết nối**, dán link kết nối quản lý gửi, bấm **Kiểm tra kết nối** rồi **Lưu**.

Ứng dụng tự lưu. Sang ngày mới, trang giữ danh sách học viên và lịch đăng, xoá số liệu của hôm trước. Gửi lại trong cùng ngày thì bản cũ trên Sheet được thay bằng bản mới, không bị đếm trùng. Mất mạng thì báo cáo được giữ lại và tự gửi khi có mạng. Có bản mới trên GitHub thì ứng dụng tự cập nhật.

## Sheet tổng hợp

| Tab | Nội dung |
|---|---|
| Hiệu suất | Mỗi nhân viên một dòng trong kỳ chọn (mặc định tháng hiện tại): số ngày báo cáo, video, bài đăng, phụ huynh đã liên hệ, tỷ lệ phản hồi, số bé được nhắc tái phí, số bé đã tái phí, tỷ lệ chốt |
| Báo cáo | Mỗi báo cáo một dòng: số video, bài đăng theo nền tảng, lịch đăng, toàn văn báo cáo |
| Tái phí | Mỗi bé trong báo cáo một dòng: tên, năm sinh, số buổi, trạng thái, gói |
| Tương tác | Mỗi phụ huynh đã liên hệ một dòng: nội dung trao đổi, kết quả |

## Nối với Google Sheet (quản lý làm một lần)

1. Mở Sheet **Tổng hợp BCCV** > menu **Tiện ích mở rộng** > **Apps Script**.
2. Xoá hết nội dung có sẵn, dán toàn bộ file [`apps-script/Code.gs`](apps-script/Code.gs), bấm biểu tượng lưu.
3. Bấm **Triển khai** > **Tùy chọn triển khai mới** > bánh răng > **Ứng dụng web**.
   - Thực thi dưới dạng: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
4. Bấm **Triển khai**, cấp quyền cho tài khoản của mình, sao chép **URL ứng dụng web** (kết thúc bằng `/exec`).
5. Gửi URL đó cho nhân viên để dán vào **Cài đặt kết nối**. Giữ link này trong nội bộ: ai có link đều gửi được báo cáo vào Sheet.

Sửa `Code.gs` sau này: **Triển khai** > **Quản lý các lần triển khai** > bút chì > Phiên bản **Mới** > Triển khai. Làm vậy link giữ nguyên.

## Phát hành bản mới (cho người làm kỹ thuật)

```
npm install
npm run dist
gh release create v1.0.1 dist/BCCV-Lino-Setup-1.0.1.exe dist/BCCV-Lino-Setup-1.0.1.exe.blockmap dist/latest.yml
```

Nhớ tăng `version` trong `package.json` trước khi build. Ứng dụng đã cài sẽ tự tải bản mới qua `latest.yml`.
