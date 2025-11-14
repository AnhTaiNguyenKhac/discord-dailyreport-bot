import { SlashCommandBuilder } from "discord.js";
import { generateWeeklyReport } from "../utils/ai.js";
import { db } from "../utils/database.js"; // chúng ta sẽ xuất db ra từ database.js
import { Buffer } from "buffer";

// Hàm chia message dài >2000 ký tự
function splitMessage(message, maxLength = 2000) {
  const chunks = [];
  let start = 0;
  while (start < message.length) {
    chunks.push(message.slice(start, start + maxLength));
    start += maxLength;
  }
  return chunks;
}

export const data = new SlashCommandBuilder()
  .setName("weekly-report")
  .setDescription("Tạo báo cáo công việc tuần cho bạn");

// Execute command
export async function execute(interaction) {
  await interaction.deferReply({ flags: 64 }); // ephemeral

  try {
    const userId = interaction.user.id;
    const today = new Date();
    const lastWeek = new Date(today);
    lastWeek.setDate(today.getDate() - 6); // 7 ngày bao gồm hôm nay

    // Lấy dữ liệu 7 ngày gần nhất của user từ Firebase
    const snapshot = await db
      .collection("reports")
      .where("user_id", "==", userId)
      .where("date", ">=", lastWeek.toISOString().split("T")[0])
      .orderBy("date", "asc")
      .get();

    if (snapshot.empty) {
      await interaction.editReply("❌ Không có dữ liệu báo cáo trong tuần gần nhất.");
      return;
    }

    // Gom dữ liệu thành dạng text để prompt cho AI
    const weeklyTasks = snapshot.docs.map(doc => {
      const data = doc.data();
      return `Ngày ${data.date}:
Tasks: ${data.raw_input.tasks}
Achievements: ${data.raw_input.achievements || "Không có"}
Blockers: ${data.raw_input.blockers || "Không có"}`;
    }).join("\n\n");

    // Gọi AI Gemini tạo báo cáo tuần
    const aiReport = await generateWeeklyReport({
      userName: interaction.user.username,
      startDate: lastWeek.toISOString().split("T")[0],
      endDate: today.toISOString().split("T")[0],
      weeklyTasks
    });

    // Tạo file TXT trực tiếp gửi Discord
    const fileName = `weekly_report_${interaction.user.username}_${today.toISOString().split("T")[0]}.txt`;
    const buffer = Buffer.from(aiReport, "utf-8");

    await interaction.followUp({
      content: "Báo cáo tuần của bạn:",
      files: [{ attachment: buffer, name: fileName }],
      ephemeral: false
    });

    await interaction.editReply("✅ Báo cáo tuần đã được tạo thành công!");
  } catch (err) {
    console.error("❌ Error generating weekly report:", err);
    await interaction.editReply("❌ Đã xảy ra lỗi khi tạo báo cáo tuần.");
  }
}
