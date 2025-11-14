import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function generateReport({ tasks, achievements, blockers }) {
  const prompt = `
      Viết một báo cáo công việc hàng ngày cho một cá nhân bằng tiếng Việt dựa trên thông tin sau:

      **Công việc được giao hôm nay:**
      ${tasks}

      **Kết quả đạt được:**
      ${achievements}

      **Khó khăn gặp phải (nếu có):**
      ${blockers}

      ---

      **HƯỚNG DẪN VIẾT CHI TIẾT:**

      **Điểm 1 - Góc nhìn & Giọng văn:**
      - Không dùng đại từ xưng hô, danh xưng.
      - Giọng văn tự nhiên, chuyên nghiệp, thân thiện nhưng không quá casual
      - Không dùng từ ngữ quá học thuật, hạn chế từ tiếng Anh nếu có từ Việt
      - Dùng từ chủ động, tích cực: "hoàn thành", "đạt được", "giải quyết" thay vì "cố gắng", "chuẩn bị"

      **Điểm 2 - Định dạng & Cấu trúc:**
      - Dạng plain text thuần, KHÔNG dùng markdown (*, **, ##, -, [ ])
      - Chia thành 4-5 đoạn văn rõ ràng, mỗi đoạn 3-4 câu
      - Mỗi phần có dòng trắng để tách biệt
      - Sắp xếp theo thứ tự: Tóm tắt → Nội dung chi tiết → Kết quả → Khó khăn (nếu có) → Kế hoạch tiếp theo

      **Điểm 3 - Cấu trúc nội dung cụ thể, ở mỗi phần sẽ là một tiểu mục (Mỗi tiểu mục sẽ đứng riêng một dòng và được in hoa tất cả các chữ cái để có thể nổi bật hơn so với báo cáo giúp người đọc dễ nhận biết được mình đang ở phần nào của báo cáo công việc):**

      **Phần 1 - Task hôm nay(1-2 câu):**
      - Ghi tóm tắt nhanh những gì đã làm hôm nay
      - Nhấn mạnh điểm chính, điểm nổi bật
      - Tạo "hook" để người đọc hiểu tổng quan

      **Phần 2 - Nội dung công việc (2-3 đoạn):**
      - Mô tả chi tiết những gì đã làm trong từng nhiệm vụ
      - Liệt kê các công việc cụ thể, từng task được hoàn thành
      - Giải thích quy trình, phương pháp nếu có ý nghĩa
      - Mô tả khối lượng công việc (ví dụ: "3 pull requests", "5 files")
      - KHÔNG cần viết từng chi tiết nhỏ, chỉ cần chi tiết quan trọng

      **Phần 3 - Kết quả đạt được (1-2 đoạn):**
      - Trình bày những kết quả, thành tựu, giá trị mà công việc mang lại
      - Đánh giá tác động 
      - Nếu có số liệu, tiến độ, thời gian tiết kiệm, hãy khi lại (ví dụ: "tăng 30%", "sớm 1 ngày")
      - Viết về thành công, không cần nhấn mạnh thất bại nhưng nếu cần cũng phải nhắc đến và đề xuất cách khắc phục

      **Phần 4 - Báo cáo công việc cụ thể (nếu cần):**
      - Ghi chú các bước thực hiện nếu có gì đặc biệt
      - Nêu những điểm nổi bật trong quá trình
      - Không cần quá chi tiết về timeline, chỉ cần mô tả logic
      - Có thể khi lại tiến độ nếu công việc được chia nhỏ

      **Phần 5 - Khó khăn & Cách giải quyết (nếu có được đề cập):**
      - Chỉ nhắc đến khó khăn nếu nó ảnh hưởng đến kết quả hoặc công việc
      - Không cần chi tiết dài, chỉ cần đề cập ngắn gọn (1-2 câu)
      - Luôn đi kèm cách giải quyết hoặc tình trạng hiện tại
      - Giữ tính tích cực: "đã giải quyết" thay vì "gặp vấn đề"

      **Phần 6 - Kế hoạch tiếp theo (hạn chế, có thể bỏ qua):**
      - Ghi chú công việc sẽ làm trong những ngày tiếp theo
      - Liên kết với công việc hôm nay (follow-up, next steps)
      - Nếu không có, có thể bỏ qua

      **Điểm 4 - Từ dùng & Cách biểu đạt:**
      - Ưu tiên từ chủ động: "hoàn thành", "giải quyết", "xây dựng", "phát triển"
      - Tránh từ chủ động quá nhẹ: "cố gắng", "chuẩn bị", "theo dõi"
      - Dùng các từ liên kết: "Hôm nay", "Ngoài ra", "Đáng chú ý", "Để cải thiện"
      - Viết số bằng chữ nếu dưới 10, viết số nếu trên 10 (hoặc ngược lại, tuỳ phong cách)
      - Không dùng viết tắt lạ lẫm, dùng viết tắt phổ biến (API, PR, DB, v.v.)

      **Điểm 5 - Độ dài & Tỷ lệ:**
      - Tổng chiều dài: 300-400 từ
      - Tóm tắt task: 1 câu câu 10-20 từ
      - Nội dung chi tiết: 150-200 từ
      - Kết quả: 100-150 từ
      - Khó khăn (nếu có được đề cập): 40-50 từ
      - Kế hoạch tiếp theo (nếu có): 20-30 từ

      **Điểm 6 - Những gì KHÔNG được phép:**
      - KHÔNG dùng bullet points (•, -, *)
      - KHÔNG dùng emojis (😊, ✅, ⚠️, v.v.)
      - KHÔNG dùng markdown bold/italic (**, __, *italic*)
      - KHÔNG dùng ký tự đặc biệt thừa ([, ], {, }, v.v.)
      - KHÔNG viết dưới dạng list (liệt kê từng dòng)
      - KHÔNG viết quá ngắn gọn, làm mất chi tiết cần thiết
      - KHÔNG viết quá dài dòng, lặp lại ý tưởng

      **Điểm 7 - Cách tổ chức các phần:**
      - Sử dụng dòng trắng để tách biệt giữa các phần chính
      - Mỗi phần là một đoạn văn riêng, không nhập chung
      - Nếu phần nào dài, có thể chia thành 2-3 đoạn nhỏ
      - Đảm bảo luồng đọc dễ dàng, từ trên xuống dưới

      **Điểm 8 - Chất lượng báo cáo:**
      - Báo cáo phải hữu ích cho người quản lý, team lead, hoặc stakeholder
      - Tập trung vào thông tin quan trọng, bỏ qua chi tiết không liên quan
      - Cân bằng giữa kỹ thuật và quản lý (phù hợp với đối tượng đọc)
      - Viết sao cho người đọc nhanh chóng hiểu được công việc và kết quả

      ---

      **YÊU CẦU CUỐI CÙNG:**
      - Bắt đầu bằng một câu tóm tắt mạnh
      - Kết thúc bằng một câu về kế hoạch tiếp theo hoặc lưu ý quan trọng
      - Đảm bảo báo cáo có thể đọc từ trên xuống dưới mà không cần quay lại
      - Báo cáo phải có giá trị, không phải chỉ là việc ghi chép

      Hãy viết báo cáo theo hướng dẫn chi tiết trên:
`;

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

// WEEKLY REPORT — thêm mới
export async function generateWeeklyReport({ userName, startDate, endDate, weeklyTasks }) {
  const prompt = `
Viết một **báo cáo công việc tuần** cho cá nhân ${userName} bằng tiếng Việt, dựa trên các dữ liệu sau:

--- 
**Khoảng thời gian:** ${startDate} → ${endDate}

**Danh sách công việc từng ngày trong tuần:**
${weeklyTasks}
---

### YÊU CẦU CHI TIẾT:
1. **Cấu trúc báo cáo:**
   - TỔNG QUAN TUẦN: mô tả ngắn gọn năng suất và xu hướng chung trong tuần
   - CÔNG VIỆC ĐÃ HOÀN THÀNH: tóm tắt chi tiết theo từng mảng (ví dụ: phát triển, kiểm thử, tối ưu, v.v.)
   - GỢI Ý KẾ HOẠCH TUẦN TỚI: đề xuất các hướng đi hoặc công việc nên tập trung, chia gợi ý theo từng ngày (Thứ 2 → Chủ nhật)

2. **Giọng văn & phong cách:**
   - Giữ văn phong chuyên nghiệp, rõ ràng, tích cực.
   - Không dùng emoji, markdown, bullet list, ký tự đặc biệt.
   - Không dùng đại từ xưng hô (tôi, bạn, mình, ...).
   - Dạng plain text, ngắt dòng rõ ràng.

3. **Độ dài:**
   - Tổng độ dài khoảng 100-200 từ.
   - Mỗi phần cách nhau 1 dòng trắng để dễ đọc.

Hãy viết báo cáo tuần theo hướng dẫn trên:
  `;

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  const result = await model.generateContent(prompt);
  return result.response.text();
}
