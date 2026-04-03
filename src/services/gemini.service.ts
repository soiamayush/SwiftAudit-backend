import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { config } from '../config';

// Initialize Bedrock client
const client = new BedrockRuntimeClient({
  region: config.awsRegion,
  credentials: {
    accessKeyId: config.awsAccessKeyId!,
    secretAccessKey: config.awsSecretAccessKey!,
  },
});

export async function analyzeWithGemini(prompt: string): Promise<string> {
  try {
    const payload = {
      prompt: prompt,              // ✅ Llama uses prompt (not messages)
      max_gen_len: 1000,           // ✅ instead of max_tokens
      temperature: 0.7,
      top_p: 0.9,
    };

    const command = new InvokeModelCommand({
      modelId: "meta.llama3-8b-instruct-v1:0", // ✅ no approval needed
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(payload),
    });

    const response = await client.send(command);

    const responseBody = JSON.parse(
      new TextDecoder().decode(response.body)
    );

    console.log("Llama response:", JSON.stringify(responseBody, null, 2));

    // ✅ Extract correct field
    return responseBody.generation;

  } catch (error) {
    console.error('Bedrock API Error:', error);
    throw new Error('Failed to generate analysis');
  }
}