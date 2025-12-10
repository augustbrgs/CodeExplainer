import "dotenv/config";
import express from "express";
import cors from "cors";
import ratelimit from "express-rate-limit";
import helmet from "helmet";
import OpenAI from "openai";

const app = express();
//security middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
})
);
const limiter = ratelimit({
    windowMs: 15 * 60 * 1000, //15 minutos
    max: 100, //limite de 100 requests por IP
    message: 'Excedido o limite de requisições do servidor, por favor tente novamente mais tarde.'
});
app.use(limiter);
app.use(express.json({limit: '10mb'}));

const API_KEY = process.env.OPENAI_API_KEY
const client = new OpenAI({
    baseURL: 'https://api.openai.com/v1',
    apiKey: API_KEY
});
 //
app.post('/api/explain-code', async (req, res) => {
  try {
    const { code, language } = req.body;

    if (!code) {
      return res.status(400).json({ error: "Código é obrigatório" });
    }

    const messages = await client.responses.create({
      role: "user",
      content: `Por favor explique este código ${language || ""} em termos simples:\n\n\`\`\`${language || ""} \n ${code}
        \n\`\`\``,
    });

    const response = await client.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages, 
      temperature: 0.3, //controle a aleatoriadade e criatividade das respostas. números baixos são respostas mais diretas e previsiveis, temperaturas mais altas são respostas mais aleeatorias e 'criativas'
      max_tokens: 800, //limite do tamanho da resposta, sendo 1 token +/- = 4 char 
    });

    const explanation = response?.choices[0]?.message.content;
    if (!explanation) {
      return res.status(500).json({ error: "Falha ao obter a explicação do código" });
    }

    res.json({explanation, language: language || "N/A"});

  } catch (err) {
  console.error("Erro de API do CodeExplainer:", err);
  res.status(500).json({ error: "Erro interno do servidor", details: err.message });
}

})

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('Servidor rodando na porta', PORT)})