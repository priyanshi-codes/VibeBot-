import { GoogleGenerativeAI } from "@google/generative-ai";


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(request) {

    try {
        const { message } = await request.json();
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash"
        });
         // 2. Start streaming
    const result = await model.generateContentStream(message);

        //text-encoder 
        const encoder = new TextEncoder();

        //readable streams
        const readable= new ReadableStream({
            async start(controller){
                for await (const chunk of result.stream){
                    const content = chunk.text();

                    if(content){
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify({content})}\n\n`))
                    }
                }
                controller.close();//most important vrna memory gyii
            }
        })

        return new Response(readable, {
            headers:{
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive"
            }
        })


    } catch (error) {
          console.error("Gemini API error:", error);
        return Response.json({
            error: "Failed to process request",
            details: error?.message || String(error)
        }, {
            status: 500
        });

    }
}