import { NextResponse } from 'next/server';
import { verifyToken } from '@/utils/auth';
import { sheetToCsv } from '@/utils/sheetToCsv';
import OpenAI from 'openai';

export async function POST(request) {
    const token = request.cookies.get('token')?.value;
    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const decoded = verifyToken(token, true);
    if (!decoded) {
        return NextResponse.json({ error: "Invalid token" }, { status: 403 });
    }
    if (decoded.role !== "USER") {
        return NextResponse.json({ error: "Access Denied" }, { status: 403 });
    }
    try {
        const data = await request.formData();
        const file = data.get('file');
        if (!file) {
            return NextResponse.json({ error: "No files received." }, { status: 400 });
        }

        const fileStream = file.stream();
        const csvData = await sheetToCsv(fileStream);
        if (!csvData) {
            return NextResponse.json({ error: "Failed to convert file to CSV." }, { status: 500 });
        }

        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        // TODO: Prevent prompt injection and other forms of abuse, improve prompt
        const response = await openai.responses.create({
            model: 'gpt-4o',
            instructions: 'You are an assistant helping to generate a financial report for a company. You will be provided with raw CSV data from a spreadsheet. Use this data to generate a section of a financial report. The report should be concise, informative, and suitable for a business audience. Do not use emojis.',
            input: csvData
        });

        return NextResponse.json({
            message: response.choices[0].message.content,
        }, { status: 200 });

    } catch (error) {
        console.error("Error in generate_data:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}