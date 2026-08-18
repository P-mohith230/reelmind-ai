import { getGeminiModel, generateStructuredJson, isGeminiConfigured } from '../src/config/gemini.config';
import { SchemaType } from '@google/generative-ai';

async function testGemini() {
  console.log('🧪 Testing Gemini API Integration...\n');
  console.log('Gemini Configured:', isGeminiConfigured() ? '✅ YES' : '❌ NO');

  const model = getGeminiModel('gemini-3.6-flash');
  if (!model) {
    console.error('Failed to get Gemini model');
    process.exit(1);
  }

  console.log('1️⃣ Testing plain text generation...');
  const prompt = 'Explain what a distributed cache is in 2 sentences.';
  const res = await model.generateContent(prompt);
  console.log('Output:\n' + res.response.text().trim() + '\n');

  console.log('2️⃣ Testing structured JSON schema generation...');
  const schema = {
    type: SchemaType.OBJECT,
    properties: {
      inferredInterest: { type: SchemaType.STRING },
      confidence: { type: SchemaType.STRING, enum: ['High', 'Medium', 'Low'] },
      recommendedTopic: { type: SchemaType.STRING }
    },
    required: ['inferredInterest', 'confidence', 'recommendedTopic']
  };

  const jsonRes = await generateStructuredJson<{
    inferredInterest: string;
    confidence: string;
    recommendedTopic: string;
  }>(
    model,
    'You are the Latent Interest Agent in Google ReelMind. Output valid JSON according to schema.',
    'A student watched a Java Garbage Collector meme and a Google Software Engineer vlog. What is their latent interest?',
    schema
  );

  console.log('Structured JSON Result:');
  console.log(JSON.stringify(jsonRes, null, 2));

  console.log('\n✅ Gemini API test completed successfully!');
}

testGemini().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
