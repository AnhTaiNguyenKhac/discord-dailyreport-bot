import fs from "fs";
import path from "path";
import { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from "discord.js";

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
  .setName("report")
  .setDescription("Create a daily report");

export async function execute(interaction) {
  const modal = new ModalBuilder()
    .setCustomId("reportModal")
    .setTitle("Daily Report");

  const tasks = new TextInputBuilder()
    .setCustomId("tasks")
    .setLabel("Task được giao hôm nay")
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)

  const achievements = new TextInputBuilder()
    .setCustomId("achievements")
    .setLabel("Kết quả đạt được")
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(false)

  const blockers = new TextInputBuilder()
    .setCustomId("blockers")
    .setLabel("Khó khăn, vấn đề gặp phải khi làm")
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(false)

  modal.addComponents(
    new ActionRowBuilder().addComponents(tasks),
    new ActionRowBuilder().addComponents(achievements),
    new ActionRowBuilder().addComponents(blockers)
  );

  await interaction.showModal(modal);
}


