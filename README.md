# Express.js Тестовое Приложение

Простое Express.js приложение с базовой настройкой безопасности и логирования, включая функциональность для USDT to LINK swap через Uniswap V4.

## Установка

```bash
npm install
```

## Запуск

### Режим разработки (с автоперезагрузкой)

```bash
npm run dev
```

### Продакшн режим

```bash
npm start
```

## Доступные эндпоинты

- `GET /` - Главная страница с информацией о сервере
- `GET /api/health` - Проверка состояния сервера
- `POST /api/usdc-to-link` - Выполнение USDC to LINK swap
- `POST /api/usdt-to-alt` - Выполнение USDT to ALT swap

### USDC to LINK Swap

**Эндпоинт:** `POST /api/usdc-to-link`

**Тело запроса:**

```json
{
  "amountIn": "100"
}
```

### USDT to ALT Swap

**Эндпоинт:** `POST /api/usdt-to-alt`

**Тело запроса:**

```json
{
  "amountIn": "100"
}
```

**Переменные окружения:**

```env
PRIVATE_KEY=ваш_приватный_ключ
```

**Ответ:**

```json
{
  "success": true,
  "message": "Подключение успешно! Сеть: polygon, Баланс: 0.1 MATIC",
  "transactionHash": "0x...",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## Переменные окружения

Создайте файл `.env` в корне проекта:

```env
NODE_ENV=development
PORT=3000
PRIVATE_KEY=ваш_приватный_ключ
```

## Используемые пакеты

- **express** - веб-фреймворк
- **cors** - middleware для CORS
- **helmet** - безопасность HTTP заголовков
- **morgan** - логирование HTTP запросов
- **dotenv** - загрузка переменных окружения
- **nodemon** - автоперезагрузка при разработке
- **ethers** - работа с Ethereum
- **@uniswap/v4-sdk** - Uniswap V4 SDK
- **@uniswap/universal-router-sdk** - Universal Router SDK

## Структура проекта

```
test/
├── app.js                    # Основной файл приложения
├── constants.js              # Константы (адреса контрактов, RPC)
├── services/
│   └── swapService.js        # Сервис для выполнения swap операций
├── abi/
│   ├── erc20.js             # ERC20 ABI
│   ├── permit2.js           # Permit2 ABI
│   └── universalRouter.js    # Universal Router ABI
├── package.json              # Зависимости и скрипты
└── README.md                 # Документация
```

## Тестирование

### Проверка здоровья сервера

```bash
curl http://localhost:5011/api/health
```

### Выполнение USDC to LINK swap

```bash
curl -X POST http://localhost:5011/api/usdc-to-link \
  -H "Content-Type: application/json" \
  -d '{
    "amountIn": "100"
  }'
```

### Выполнение USDT to ALT swap

```bash
curl -X POST http://localhost:5011/api/usdt-to-alt \
  -H "Content-Type: application/json" \
  -d '{
    "amountIn": "100"
  }'
```

**⚠️ Внимание:** Приватный ключ должен быть установлен в переменных окружения. Никогда не передавайте приватные ключи в запросах. В продакшене используйте безопасные методы аутентификации.
