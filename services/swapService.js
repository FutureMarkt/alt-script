const { ethers } = require("ethers");
const {
  rpc,
  UNIVERSAL_ROUTER_ADDRESS,
  PERMIT2_ADDRESS,
  USDC_TOKEN,
  USDT_TOKEN,
  LINK_TOKEN,
  ALT_TOKEN,
} = require("../constants");
const { ERC20_ABI } = require("../abi/erc20");
const { PERMIT2_ABI } = require("../abi/permit2");
const { UNIVERSAL_ROUTER_ABI } = require("../abi/universalRouter");

class SwapService {
  constructor() {
    this.provider = new ethers.providers.JsonRpcProvider(rpc);
  }

  async usdcToLink(amountIn = "100") {
    try {
      if (!process.env.PRIVATE_KEY) {
        throw new Error("PRIVATE_KEY не установлен в переменных окружения");
      }

      const signer = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);

      // Проверяем подключение к сети
      const network = await this.provider.getNetwork();
      const balance = await signer.getBalance();

      console.log("Подключение к сети:", network);
      console.log("Адрес кошелька:", signer.address);
      console.log("Баланс:", ethers.utils.formatEther(balance), "MATIC");

      const permit2Contract = new ethers.Contract(
        PERMIT2_ADDRESS,
        PERMIT2_ABI,
        signer
      );

      const tokenContract = new ethers.Contract(USDC_TOKEN, ERC20_ABI, signer);

      const decimals = await tokenContract.decimals();
      console.log("decimals", decimals);

      // Проверяем существующий allowance для токенов
      const currentAllowance = await tokenContract.allowance(
        signer.address,
        PERMIT2_ADDRESS
      );

      const amountInBN = ethers.BigNumber.from(amountIn);
      console.log("Требуемая сумма:", amountInBN.toString());
      console.log(
        "Текущий allowance для Permit2:",
        currentAllowance.toString()
      );

      // Проверяем, нужен ли approval для токенов
      if (currentAllowance.lt(amountInBN)) {
        console.log("Выполняем approval для токенов...");
        const maxApproval = ethers.utils.parseUnits("1000000000", decimals);
        const tx1 = await tokenContract.approve(PERMIT2_ADDRESS, maxApproval, {
          gasPrice: ethers.utils.parseUnits("30", "gwei"),
        });
        await tx1.wait();
        console.log("Approval для токенов выполнен");
      } else {
        console.log("Approval для токенов уже достаточен");
      }

      console.log("Approval проверен и выполнен при необходимости");

      const router = new ethers.Contract(
        UNIVERSAL_ROUTER_ADDRESS,
        UNIVERSAL_ROUTER_ABI,
        signer
      );

      const poolKey = {
        currency0: USDC_TOKEN,
        currency1: LINK_TOKEN,
        fee: 3000,
        tickSpacing: 60,
        hooks: "0x0000000000000000000000000000000000000000",
      };

      const commands = ethers.utils.solidityPack(["uint8"], [0x10]); // SWAP_EXACT_IN_SINGLE

      // Encode swap actions
      const actions = ethers.utils.solidityPack(
        ["uint8", "uint8", "uint8"],
        [0x06, 0x0c, 0x0f] // Actions: SWAP_EXACT_IN_SINGLE, SETTLE_ALL, TAKE_ALL
      );

      const exactInputSingleParams = ethers.utils.defaultAbiCoder.encode(
        [
          "tuple(tuple(address currency0, address currency1, uint24 fee, int24 tickSpacing, address hooks) poolKey, bool zeroForOne, uint128 amountIn, uint128 amountOutMinimum, bytes hookData)",
        ],
        [
          {
            poolKey,
            zeroForOne: true, // Swap USDT -> LINK
            amountIn: ethers.BigNumber.from(amountIn),
            amountOutMinimum: ethers.BigNumber.from(0),
            hookData: "0x",
          },
        ]
      );

      const params = [
        exactInputSingleParams,
        ethers.utils.defaultAbiCoder.encode(
          ["address", "uint128"],
          [poolKey.currency0, ethers.BigNumber.from(amountIn)]
        ),
        ethers.utils.defaultAbiCoder.encode(
          ["address", "uint128"],
          [poolKey.currency1, ethers.BigNumber.from(0)]
        ),
      ];

      const inputs = [
        ethers.utils.defaultAbiCoder.encode(
          ["bytes", "bytes[]"],
          [actions, params]
        ),
      ];
      const deadline = Math.floor(Date.now() / 1000) + 60 * 30; // 30-minute expiry

      console.log("commands", commands);
      console.log("inputs", inputs);
      console.log("deadline", deadline);
      console.log("Sending transaction...");

      const tx = await router.execute(commands, inputs, deadline, {
        value: 0,
        gasPrice: ethers.utils.parseUnits("30", "gwei"),
      });
      console.log("tx", tx);

      // Ждем подтверждения транзакции с таймаутом
      const receipt = await Promise.race([
        tx.wait(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Transaction timeout")), 60000)
        ),
      ]);

      console.log("Transaction receipt:", receipt);
      console.log("Swap Successful");

      return {
        success: true,
        message: `Успешный! Сеть: ${
          network.name
        }, Баланс: ${ethers.utils.formatEther(balance)} MATIC`,
        transactionHash: tx.hash,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error("Ошибка в swap:", error);
      return {
        success: false,
        message: `Ошибка: ${error.message}`,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async usdtToAlt(amountIn = "100") {
    try {
      if (!process.env.PRIVATE_KEY) {
        throw new Error("PRIVATE_KEY не установлен в переменных окружения");
      }

      const signer = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);

      // Проверяем подключение к сети
      const network = await this.provider.getNetwork();
      const balance = await signer.getBalance();

      console.log("Подключение к сети:", network);
      console.log("Адрес кошелька:", signer.address);
      console.log("Баланс:", ethers.utils.formatEther(balance), "MATIC");

      const permit2Contract = new ethers.Contract(
        PERMIT2_ADDRESS,
        PERMIT2_ABI,
        signer
      );

      const tokenContract = new ethers.Contract(USDT_TOKEN, ERC20_ABI, signer);

      const decimals = await tokenContract.decimals();
      console.log("decimals", decimals);

      // Проверяем существующий allowance для токенов
      const currentAllowance = await tokenContract.allowance(
        signer.address,
        PERMIT2_ADDRESS
      );

      const amountInBN = ethers.BigNumber.from(amountIn);
      console.log("Требуемая сумма:", amountInBN.toString());
      console.log(
        "Текущий allowance для Permit2:",
        currentAllowance.toString()
      );

      // Проверяем, нужен ли approval для токенов
      if (currentAllowance.lt(amountInBN)) {
        console.log("Выполняем approval для токенов...");
        const maxApproval = ethers.utils.parseUnits("1000000000", decimals);
        const tx1 = await tokenContract.approve(PERMIT2_ADDRESS, maxApproval, {
          gasPrice: ethers.utils.parseUnits("30", "gwei"),
        });
        await tx1.wait();
        console.log("Approval для токенов выполнен");
      } else {
        console.log("Approval для токенов уже достаточен");
      }

      console.log("Approval проверен и выполнен при необходимости");

      const router = new ethers.Contract(
        UNIVERSAL_ROUTER_ADDRESS,
        UNIVERSAL_ROUTER_ABI,
        signer
      );

      const poolKey = {
        currency0: USDT_TOKEN,
        currency1: ALT_TOKEN,
        fee: 3000,
        tickSpacing: 60,
        hooks: "0x0000000000000000000000000000000000000000",
      };

      const commands = ethers.utils.solidityPack(["uint8"], [0x10]); // SWAP_EXACT_IN_SINGLE

      // Encode swap actions
      const actions = ethers.utils.solidityPack(
        ["uint8", "uint8", "uint8"],
        [0x06, 0x0c, 0x0f] // Actions: SWAP_EXACT_IN_SINGLE, SETTLE_ALL, TAKE_ALL
      );

      const exactInputSingleParams = ethers.utils.defaultAbiCoder.encode(
        [
          "tuple(tuple(address currency0, address currency1, uint24 fee, int24 tickSpacing, address hooks) poolKey, bool zeroForOne, uint128 amountIn, uint128 amountOutMinimum, bytes hookData)",
        ],
        [
          {
            poolKey,
            zeroForOne: true, // Swap USDT -> ALT
            amountIn: ethers.BigNumber.from(amountIn),
            amountOutMinimum: ethers.BigNumber.from(0),
            hookData: "0x",
          },
        ]
      );

      const params = [
        exactInputSingleParams,
        ethers.utils.defaultAbiCoder.encode(
          ["address", "uint128"],
          [poolKey.currency0, ethers.BigNumber.from(amountIn)]
        ),
        ethers.utils.defaultAbiCoder.encode(
          ["address", "uint128"],
          [poolKey.currency1, ethers.BigNumber.from(0)]
        ),
      ];

      const inputs = [
        ethers.utils.defaultAbiCoder.encode(
          ["bytes", "bytes[]"],
          [actions, params]
        ),
      ];
      const deadline = Math.floor(Date.now() / 1000) + 60 * 30; // 30-minute expiry

      console.log("commands", commands);
      console.log("inputs", inputs);
      console.log("deadline", deadline);
      console.log("Sending transaction...");

      const tx = await router.execute(commands, inputs, deadline, {
        value: 0,
        gasPrice: ethers.utils.parseUnits("30", "gwei"),
      });
      console.log("tx", tx);

      // Ждем подтверждения транзакции с таймаутом
      const receipt = await Promise.race([
        tx.wait(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Transaction timeout")), 60000)
        ),
      ]);

      console.log("Transaction receipt:", receipt);
      console.log("Swap Successful");

      return {
        success: true,
        message: `Успешный! Сеть: ${
          network.name
        }, Баланс: ${ethers.utils.formatEther(balance)} MATIC`,
        transactionHash: tx.hash,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error("Ошибка в swap:", error);
      return {
        success: false,
        message: `Ошибка: ${error.message}`,
        timestamp: new Date().toISOString(),
      };
    }
  }
}

module.exports = SwapService;
