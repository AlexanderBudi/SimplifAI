SimplifAI
An accessible, full-stack educational platform driven by an adaptive Socratic AI agent. SimplifAI is designed to optimize the learning experience for neurodivergent students by breaking down complex study materials into interactive, digestible formats.

Built rapidly during a 48-hour hackathon, this platform leverages a custom RAG (Retrieval-Augmented Generation) pipeline to transform user-uploaded documents into dynamic, context-aware study aids.

🚀 Key Features
- Custom RAG Pipeline: Parses and processes user-uploaded documents with clean context handling to ensure highly accurate information retrieval.

- Dynamic Study Generation: Automatically converts dense document context into interactive flashcards and visual mind maps.

- Adaptive Socratic AI: An intelligent agent that guides users through their materials using the Socratic method, promoting active recall and deeper understanding rather than simply providing direct answers.

- Accessible UI & Neurodivergent Optimization:

- Integrated Web Speech API (TTS) for seamless audio-based learning.

- KaTeX integration for clean, readable rendering of complex mathematical and scientific formulas.

- Built-in Pomodoro workflow to assist users with focus, pacing, and time management.

🛠️ Technical Architecture
AI & Data Handling: Custom RAG pipeline, Large Language Model (LLM) integration, Context Handling, Prompt Engineering.

Frontend & Accessibility: Web Speech API (Text-to-Speech), KaTeX UI rendering.

(Note to self: Add your specific frontend/backend frameworks here, e.g., React, FastAPI, Node.js, etc.)

⚙️ Setup and Installation
1. Clone the repository

Bash
git clone https://github.com/AlexanderBudi/SimplifAI
cd SimplifAI

2. Environment Variables
Create a .env file in the root directory and add your required API keys for the LLM integration:

Plaintext
LLM_API_KEY=your_api_key_here
💻 Usage
Start the local development server.

Upload a PDF, text file, or study document via the main dashboard.

The RAG pipeline will parse the context, allowing you to interact with the Socratic agent, generate flashcards, or initiate a Pomodoro study session based on the uploaded material.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
