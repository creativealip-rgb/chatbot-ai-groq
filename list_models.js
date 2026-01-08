import 'dotenv/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

async function listModels() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" }); // Dummy init
        // Actually there is no direct listModels on client instance in some versions, 
        // but let's check the GoogleGenerativeAI class capabilities via documentation or just try a valid known model.
        // Wait, the error suggests calling ListModels.
        // In the Node SDK, it might be available differently.

        // Let's try to just hit the API to list models using fetch if SDK doesn't expose it easily, 
        // but SDK usually does via `genAI.getGenerativeModel`... wait that gets a model.

        // I'll try to use a simple fetch to the REST API using the key.
        const key = process.env.GEMINI_API_KEY;
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.models) {
            console.log('Available Models:');
            data.models.forEach(m => console.log(m.name));
        } else {
            console.log('No models found or error structure:', data);
        }
    } catch (error) {
        console.error('Error listing models:', error);
    }
}

listModels();
