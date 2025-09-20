require("dotenv").config();
const { Client, GatewayIntentBits, AttachmentBuilder } = require("discord.js");
const { GoogleGenAI } = require("@google/genai");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessages,
  ],
});

const ai = new GoogleGenAI({});

const generateImage = async (prompt) => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image-preview",
    contents: prompt,
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.text) {
      console.log(part.text);
    } else if (part.inlineData) {
      const imageData = part.inlineData.data;
      const buffer = Buffer.from(imageData, "base64");
      return buffer;
    }
  }
};

const generateContent = async (prompt) => {
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
    config: {
      maxOutputTokens: 100,
    },
  });

  return response.text;
};

client.once("clientReady", () => {
  console.log(`Bot is ready as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  const isBot = message.author.bot;
  if (isBot) {
    console.log("Bot:", message.content);
    return;
  }

  // const bufferImage = await generateImage(message.content);

  // if (bufferImage) {
  //   const attachment = new AttachmentBuilder(bufferImage, {
  //     name: "generated-image.png",
  //   });
  //   message.channel.send({ files: [attachment] });
  // }

  // Generate ai response
  const aiReply = await generateContent(message.content);

  message.reply(aiReply);
  console.log(`User: ${message.content}`);
});

client.login(process.env.DISCORD_BOT_TOKEN);
