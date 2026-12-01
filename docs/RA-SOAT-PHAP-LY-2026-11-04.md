# Rà soát sơ bộ pháp lý AKACONS — 04/11/2026

🤖 Báo cáo do AI tạo từ mã nguồn, chỉ để tham khảo, không phải ý kiến pháp lý. Phần lớn mục 🔴 là chỉnh sửa nhỏ trong code, làm được trong vài giờ, không cần quá lo. Việc gì quan trọng thì hỏi lại người làm luật.

## Phạm vi và phương pháp

- Đọc mã nguồn hiện có, bao gồm bản HTML thực sự được phục vụ qua `next.config.mjs`, các script chạy cùng bản HTML đó, công cụ AI, báo giá và API tương ứng. Đối chiếu một số dấu hiệu trên HTML công khai `https://www.akacons.vn/`.
- Dùng hướng dẫn `.vn-law-check/AGENTS.md`, triage và các checklist 01, 02, 04, 05, 07, 08. Bộ nguồn ghi cập nhật ngày 03/11/2026, chưa quá ba tháng. Đã tra cứu bổ sung nguồn Chính phủ/Bộ Công an; chưa đối chiếu toàn văn mọi nghị định trong bộ checklist.
- Đã thử chạy `bash .vn-law-check/scripts/scan.sh src` nhưng máy thiếu Bash (`execvpe(/bin/bash) failed`). Thay thế bằng tìm kiếm `rg` và đọc trực tiếp code theo các nhóm tín hiệu của script. Không coi đây là lần chạy scan.sh thành công.
- Không đọc credential, không truy cập dữ liệu khách hàng, không gửi form, không gọi API tạo ảnh trả phí, không sửa ứng dụng. Chưa kiểm tra qua trình duyệt có tương tác và chưa đo lưu lượng mạng thực tế.

Phân loại: website giới thiệu dịch vụ, có form và công cụ xử lý dữ liệu; tối thiểu mức 1, bổ sung kiểm tra thông tin thương mại/quảng cáo và AI. Chưa thấy giỏ hàng, checkout, cổng thanh toán, giao kết hợp đồng điện tử hay chức năng cho người bán bên thứ ba. Đăng nhập CMS nội bộ không tự làm website thành nền tảng/SaaS mức 3. Không áp hàng loạt nghĩa vụ của sàn, livestream, affiliate hoặc mobile app. Trạng thái thông báo/đăng ký TMĐT cần xét theo hoạt động thật; chưa kết luận thiếu đăng ký chỉ vì không có logo.

## 🔴 Hai mục ưu tiên sửa trong code/nội dung

### 1. Chưa có chính sách bảo vệ dữ liệu để mở đọc

Bằng chứng: `public/akacons-website-source/index.html:667` dùng `<span>` cho cả “Chính sách bảo mật”, “Điều khoản sử dụng”, “Chính sách chất lượng”. Không có đường dẫn hoặc nội dung chính sách tương ứng trong các route/mã nguồn đã kiểm tra. HTML public cũng có đúng các span này. Trong khi đó `/bao-gia` lưu tên khách và thông tin công trình vào lịch sử, `/ai` có luồng xử lý ảnh và mã nhân viên.

Chưa thấy thông tin dễ tìm về mục đích, bên nhận dữ liệu, thời gian lưu và cách thực hiện quyền dữ liệu. Căn cứ đối chiếu: Luật 91/2025/QH15 (ban hành 26/06/2025, hiệu lực 01/01/2026), Điều 4 và Điều 9; hướng dẫn thực hiện quyền tại Nghị định 356/2025/NĐ-CP cần kiểm tra toàn văn khi soạn cam kết thời hạn.

Đề xuất: tạo trang chính sách thật, nối liên kết footer, giải thích riêng dữ liệu khách, ứng viên và nhân viên; liệt kê các dịch vụ nhận dữ liệu đã xác nhận, thời hạn lưu, kênh yêu cầu chỉnh sửa/xóa/rút đồng ý. Không tự bịa thời hạn hay cam kết thay doanh nghiệp. Trang chính sách là cách triển khai thông tin minh bạch; không mặc định chỉ cần có trang là đã đáp ứng mọi nghĩa vụ.

Nguồn: [Công báo Luật 91/2025/QH15](https://congbao.chinhphu.vn/van-ban/luat-so-91-2025-qh15-45578.htm), [Bộ Công an giải thích Điều 9](https://bocongan.gov.vn/chinh-sach-phap-luat/bai-viet/khuyen-cao-doanh-nghiep-chu-dong-trong-bao-ve-bi-mat-kinh-doanh-bi-mat-cong-nghe-va-tai-san-tri-tue-1791963920).

### 2. Surface Studio công khai quảng bá xử lý AI nhưng code chỉ mô phỏng màu

Bằng chứng: `public/akacons-website-source/index.html:605` ghi “Phối mẫu bằng AI”; phần chờ ghi “AI đang phối mẫu”. Trong `public/akacons-website-source/js/app.js:425`, kết quả được tạo bằng màu nền và kích thước texture; nhánh `sd-run` tại dòng 467 chỉ đổi trạng thái và chờ 1.800 ms. Ảnh được mở bằng `URL.createObjectURL` tại dòng 448; không có lời gọi API AI trong luồng này. Đây là luồng khác với `/ai` và API render thật.

Rủi ro: mô tả khả năng dịch vụ có thể khiến người dùng hiểu sai. Căn cứ đối chiếu: yêu cầu thông tin trung thực tại Điều 19 Luật Quảng cáo 16/2012/QH13, sửa đổi bởi Luật 75/2025/QH15 (hiệu lực sửa đổi 01/01/2026); thông tin dịch vụ theo Luật 19/2023/QH15 (hiệu lực 01/07/2024). Không kết luận đã có hành vi vi phạm pháp luật.

Đề xuất: đổi nội dung thành “Mô phỏng màu sắc — bản thử nghiệm” cho đúng chức năng đang chạy, hoặc kết nối xử lý AI thật và thông báo dữ liệu trước khi gửi. Giữ lời nhắc kết quả chỉ tham khảo, cần duyệt mẫu thật.

Nguồn: [Văn bản hợp nhất Luật Quảng cáo trên Cổng Chính phủ](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/8/88-vbhn-vpqh.pdf), [Luật 19/2023/QH15 trên CSDL quốc gia](https://vbpl.moj.gov.vn/boyte/Pages/vbpq-toanvan.aspx?ItemID=161263&Keyword=). Hai liên kết toàn văn chưa tải đọc trọn vẹn trong lượt kiểm tra này; cần đối chiếu lại điều khoản trước khi ra quyết định pháp lý.

## 🟡 Năm mục nên cải thiện/xác minh

1. **Dữ liệu gửi qua API AI chưa được giải thích tại điểm sử dụng.** `src/components/ai-workspace.tsx:22` gửi ảnh gốc, mask, mô tả và mã nhân viên tới API của website. `src/lib/ai/openai-adapter.ts:69` gửi ảnh gốc và mask sang OpenAI, dòng 77 gửi mã nhân viên qua trường `user`. Mask không có nghĩa nhà cung cấp chỉ nhận vùng đã tô: adapter gửi toàn bộ ảnh gốc đã chuyển PNG. API có kiểm tra vai trò tại `src/app/api/render/jobs/route.ts:38`; không xác nhận người dùng công khai đã gửi được ảnh, và không có căn cứ nói ảnh trong Surface Studio mô phỏng bị tải ra ngoài. Đề xuất: thông báo bên nhận/mục đích, hướng dẫn che thông tin cá nhân, giảm dữ liệu định danh; xác minh căn cứ xử lý và quyền đối với ảnh trước khi vận hành. Nếu dựa trên đồng ý thì cần cơ chế rõ ràng, kiểm chứng được; nếu có căn cứ khác phải xác định và lưu hồ sơ phù hợp. Căn cứ: Điều 9 Luật 91/2025/QH15; không mặc định mọi xử lý dữ liệu nhân viên đều bắt buộc thêm checkbox.

2. **Lịch sử có dữ liệu khách nhưng chưa thấy thời hạn và thao tác xóa.** `src/app/bao-gia/page.tsx:14` lưu tên khách và tên công trình; `src/lib/usage-history.ts:36` lưu tối đa 250 bản ghi vào localStorage, không có TTL hay hàm xóa lịch sử trong module. `src/components/ai-workspace.tsx:22` còn lưu tên tệp, ghi chú, ảnh kết quả. Giới hạn số bản ghi không phải thời hạn lưu. Đề xuất: xác định nhu cầu lưu, bổ sung thời hạn và xóa theo người dùng/công trình, thông báo rõ việc lưu trên trình duyệt dùng chung; tiếp nhận yêu cầu dữ liệu qua đầu mối cụ thể. Căn cứ đối chiếu: Điều 4 và các nguyên tắc xử lý theo Luật 91/2025/QH15. Chưa có bằng chứng doanh nghiệp từ chối yêu cầu xóa thật.

3. **Form tư vấn/CV có giao diện nhập nhưng chưa thấy xử lý gửi.** Form tại `public/akacons-website-source/index.html:436` và dòng 562 có nút `type="button"`, không có handler gửi tương ứng trong các script đã đọc. Không có thông báo mục đích hoặc cơ chế ghi nhận căn cứ xử lý tại đây. Chưa kết luận dữ liệu form đã được lưu hay chuyển cho bên thứ ba. Đề xuất: khi hoàn thiện form, thêm thông tin xử lý và cơ chế đồng ý thích hợp ngay tại điểm gửi, ghi nhận phiên bản thông báo và thời điểm nếu dùng căn cứ đồng ý, tách mục đích tư vấn/tuyển dụng/marketing. Trong lúc chưa hoạt động nên ghi rõ hoặc hướng người dùng tới hotline/email. Căn cứ: Điều 9, Điều 25 Luật 91/2025/QH15, có ngoại lệ xử lý không cần đồng ý cần xét theo tình huống.

4. **Thông tin bảo hành/khiếu nại chưa có bản điều kiện dễ truy cập.** HTML tại dòng 397–402 hứa bảo hành bằng văn bản và phản hồi 24 giờ; `js/data.js:79` và dòng 84 đánh dấu tài liệu bảo hành `ready: true` nhưng không có `href`; `js/app.js:375` tạo nút tải với `href="#"`. Có hotline/email, nhưng chưa thấy quy trình tiếp nhận khiếu nại, phạm vi/thời hạn/ngoại lệ bảo hành đầy đủ trong nội dung đã kiểm tra. Đề xuất: công bố điều kiện thực tế đã được doanh nghiệp duyệt, gắn tài liệu tải thật và phân biệt phản hồi ban đầu với hoàn thành xử lý. Căn cứ đối chiếu: Điều 21, 30, 31 Luật 19/2023/QH15 (hiệu lực 01/07/2024); chưa kiểm tra hợp đồng giấy hoặc hồ sơ ngoài website.

5. **Các tuyên bố năng lực cần bằng chứng nghiệp vụ.** HTML tại dòng 141–142 nêu 1.000+ công trình và 1,5 triệu+ m², dòng 223 nói về kinh nghiệm với Vingroup, Petrolimex, Regal Group. Mã nguồn không chứng minh hoặc bác bỏ các con số đó. Đề xuất: doanh nghiệp rà soát hồ sơ, phân biệt thành tích pháp nhân với kinh nghiệm cá nhân/đội ngũ, điều chỉnh câu chữ theo bằng chứng. Căn cứ đối chiếu: Điều 19 Luật Quảng cáo 16/2012/QH13 sửa đổi bởi Luật 75/2025/QH15. Đây là yêu cầu xác minh, không phải phát hiện quảng cáo sai sự thật.

## 🟢 Điểm tích cực quan sát được

- Footer công khai tên công ty, mã số thuế, địa chỉ, điện thoại và email tại HTML dòng 658–665. Chỉ xác nhận có công bố, chưa xác minh thông tin đăng ký doanh nghiệp thực tế. Liên quan thông tin bên kinh doanh theo Luật 19/2023/QH15.
- Có cảnh báo ảnh phối cảnh chỉ tham khảo và xác nhận bằng mẫu thật tại HTML dòng 630. Công cụ `/ai` dùng nhãn AI, ảnh kết quả có alt “Kết quả render AI”. Có dấu hiệu nhận diện chức năng AI theo hướng Luật 134/2025/QH15 (hiệu lực 01/03/2026), chưa chứng nhận đầy đủ nghĩa vụ gắn nhãn khi ảnh được xuất hoặc chia sẻ ra ngoài. [Nguồn Chính phủ về minh bạch AI](https://xaydungchinhsach.chinhphu.vn/nhung-noi-dung-dang-chu-y-cua-luat-tri-tue-nhan-tao-119260212091614393.htm).
- Không tìm thấy mã Google Analytics, Meta Pixel, TikTok Pixel, Clarity hoặc Hotjar trong source ứng dụng và các script HTML công khai đã kiểm tra. Chưa có cơ sở báo lỗi “tracking chạy trước khi đồng ý” theo Điều 9/khoản 8 Điều 28 Luật 91/2025/QH15. Đây chỉ là kết quả tìm kiếm trong phạm vi code, không thay cho kiểm tra request/cookie ở trình duyệt hay cấu hình hosting.

## 🟡 Hồ sơ và vận hành cần xác minh ngoài code

- Hosting phản hồi nhận diện Vercel; có Supabase Auth và adapter OpenAI. Chưa xác minh region, hợp đồng xử lý dữ liệu, dữ liệu thực tế hay lịch sử vận hành. Nếu có dữ liệu cá nhân được chuyển/xử lý ở nước ngoài, đối chiếu Điều 20 Luật 91/2025/QH15 và các ngoại lệ; không suy rằng dùng dịch vụ nước ngoài tự nó là vi phạm. Với dữ liệu nhân viên phải xét ngoại lệ cụ thể, không áp nguyên xi cho dữ liệu khách hàng. Nên hỏi người làm luật.
- Chưa xác minh quy mô doanh nghiệp, DPIA, nhân sự bảo vệ dữ liệu hay quy trình sự cố. Xem Điều 21–23, 33, 38 Luật 91/2025/QH15 và diện miễn/hoãn tương ứng; thiếu bằng chứng trong repository không chứng minh thiếu hồ sơ. Nên hỏi người làm luật.
- Chưa thấy chức năng đặt hàng trực tuyến. Xem hoạt động thực tế và điều kiện thông báo/đăng ký theo Luật 122/2025/QH15 (hiệu lực 01/07/2026), không kết luận phải đăng ký như sàn. [Nguồn cơ quan quản lý về phạm vi hoạt động TMĐT](https://idea.gov.vn/default.aspx?do=detail&id=0ddbd0ee-5155-4dad-aaa3-a00015867976&page=news). Nên hỏi người làm luật.

Mức phạt cụ thể cho các phát hiện của lượt kiểm tra này: **CHƯA XÁC MINH**. Không áp mức trần hoặc cộng các mức phạt trong bộ checklist để dự đoán chế tài cho AKACONS.

## Giới hạn & khuyến nghị

Đây là rà soát sơ bộ, không khẳng định website vi phạm hay đã tuân thủ đầy đủ pháp luật. Bản local và bản deploy có thể khác nhau; nội dung CMS, hồ sơ doanh nghiệp, hợp đồng và các biện pháp ngoài mã nguồn chưa được kiểm tra. Chưa xác minh toàn văn mọi căn cứ/nghị định của bộ checklist; các mục viện dẫn cần được đối chiếu tình trạng hiệu lực và phạm vi áp dụng trên vbpl.vn/thuvienphapluat.vn, ưu tiên văn bản gốc Chính phủ. Tham vấn luật sư trước quyết định cuối cùng, nhất là hai mục đỏ.

Thứ tự đề xuất: hoàn thiện chính sách và các liên kết pháp lý; sửa mô tả Surface Studio; xác định căn cứ xử lý, thông báo và vòng đời dữ liệu cho công cụ nội bộ; hoàn thiện form và điều kiện bảo hành.

Có thể yêu cầu tiếp: “soạn chính sách bảo mật cho dự án này” hoặc “sửa hai mục đỏ”.
