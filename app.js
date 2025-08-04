const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
require("dotenv").config();

const SwapService = require("./services/swapService");

const app = express();
const PORT = process.env.PORT || 5011;

// Middleware
app.use(helmet()); // Безопасность
app.use(cors()); // CORS
app.use(morgan("combined")); // Логирование
app.use(express.json()); // Парсинг JSON
app.use(express.urlencoded({ extended: true })); // Парсинг URL-encoded

// Базовый маршрут
app.get("/", (req, res) => {
  res.json({
    message: "Express.js сервер успешно запущен!",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// API маршруты
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// USDC to LINK swap endpoint
app.post("/api/usdc-to-link", async (req, res) => {
  try {
    const { amountIn = "100" } = req.body;

    const swapService = new SwapService();
    const result = await swapService.usdcToLink(amountIn);

    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error("Ошибка в эндпоинте usdc-to-link:", error);
    res.status(500).json({
      success: false,
      error: "Внутренняя ошибка сервера",
      message: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// USDT to ALT swap endpoint
app.post("/api/usdt-to-alt", async (req, res) => {
  try {
    const { amountIn = "100" } = req.body;

    const swapService = new SwapService();
    const result = await swapService.usdtToAlt(amountIn);

    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error("Ошибка в эндпоинте usdt-to-alt:", error);
    res.status(500).json({
      success: false,
      error: "Внутренняя ошибка сервера",
      message: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Что-то пошло не так!",
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Внутренняя ошибка сервера",
  });
});

// 404 обработчик
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Маршрут не найден",
    path: req.originalUrl,
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📱 API доступен по адресу: http://localhost:${PORT}`);
  console.log(`🔍 Проверка здоровья: http://localhost:${PORT}/api/health`);
  console.log(
    `💱 USDC to LINK swap: POST http://localhost:${PORT}/api/usdc-to-link`
  );
  console.log(
    `💱 USDT to ALT swap: POST http://localhost:${PORT}/api/usdt-to-alt`
  );
});

module.exports = app;
