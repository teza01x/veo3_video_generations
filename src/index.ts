import { GoogleGenAI } from "@google/genai";
import * as dotenv from "dotenv";

dotenv.config();

async function generateVideo() {
  // Initialize the Gemini client
  const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_API_KEY,
  });

  // write your prompt here
  const prompt ="";

  // Start the video generation operation
  let operation = await ai.models.generateVideos({
    model: "veo-3.1-generate-preview",
    prompt,
  });

  // Wait until the operation is complete
  while (!operation.done) {
    console.log("⏳ Waiting for video generation to complete...");
    await new Promise((resolve) => setTimeout(resolve, 30_000));

    operation = await ai.operations.getVideosOperation({
      operation,
    });
  }

  // Safely check if response and videos exist
  const videoFile = operation.response?.generatedVideos?.[0]?.video;

  if (!videoFile) {
    throw new Error("❌ No video file found in the response.");
  }

  // clean it for filename
  const safeName = prompt
    .replace(/[<>:"/\\|?*\n\r]+/g, "") // remove forbidden characters
    .replace(/\s+/g, " ") // normalize spaces
    .trim()
    .slice(0, 60); // limit filename length

  const savePath = `src/videos/${safeName}.mp4`;

  // Download the generated video
  await ai.files.download({
    file: videoFile,
    downloadPath: savePath,
  });

  console.log("✅ Generated video saved to generated_video.mp4");
}

generateVideo().catch((err) => {
  console.error("⚠️ Video generation failed:", err);
});
