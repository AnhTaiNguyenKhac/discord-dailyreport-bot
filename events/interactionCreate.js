import { Buffer } from "node:buffer";
import { generateReport } from "../utils/ai.js";
import { saveReport } from "../utils/database.js";

// Hàm chia message dài
function splitMessage(message, maxLength = 2000) {
  const chunks = [];
  let start = 0;
  while (start < message.length) {
    chunks.push(message.slice(start, start + maxLength));
    start += maxLength;
  }
  return chunks;
}

export const name = "interactionCreate";
export const once = false;

export async function execute(interaction, client) {
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;
    await command.execute(interaction);
  }

  if (interaction.isModalSubmit() && interaction.customId === "reportModal") {
    await interaction.deferReply({ flags: 64 }); // ephemeral

    const tasks = interaction.fields.getTextInputValue("tasks");
    const achievements = interaction.fields.getTextInputValue("achievements");
    const blockers = interaction.fields.getTextInputValue("blockers");

    // Tạo báo cáo bằng AI
    let aiReport;
    try {
      aiReport = await generateReport({ tasks, achievements, blockers });
    } catch (err) {
      console.error("❌ AI generate error:", err);
      await interaction.editReply("❌ Failed to generate report. Please try again later.");
      return;
    }

    // Tạo object report
    const reportData = {
      user_id: interaction.user.id,
      date: new Date().toISOString().split("T")[0],
      report: aiReport,
      raw_input: { tasks, achievements, blockers }
    };

    // Lưu report lên Firebase
    await saveReport(reportData);

    const reportText = `BÁO CÁO CÔNG VIỆC NGÀY \n\n${aiReport}`;

    // Gửi file txt trực tiếp từ buffer
    // Lấy thông tin người dùng và ngày hiện tại
    const username = interaction.user.username.replace(/[^a-zA-Z0-9_-]/g, "_"); // loại bỏ ký tự đặc biệt
    const date = new Date().toISOString().split("T")[0]; // dạng YYYY-MM-DD

    // Tạo buffer từ nội dung báo cáo
    const buffer = Buffer.from(reportText, "utf-8");

    // Gửi file TXT với tên tùy chỉnh
    await interaction.followUp({
      content: `Báo cáo công việc ngày của **${interaction.user.username}** (${date}):`,
      files: [
        {
          attachment: buffer,
          name: `DailyReport_${username}_${date}.txt`
        }
      ]
    });

    // Hoàn tất reply chính
    await interaction.editReply("✅ Báo cáo đã được tạo thành công!");
  }
}
