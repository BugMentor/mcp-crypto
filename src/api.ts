import axios from 'axios';

// Ticker mapping (BTC -> bitcoin)
export const tickerMap: Record<string, string> = {
  btc: 'bitcoin',
  eth: 'ethereum',
  sol: 'solana',
  doge: 'dogecoin',
  dot: 'polkadot',
  matic: 'matic-network',
};

export async function fetchCryptoPrice(cryptoId: string): Promise<string> {
  let normalizedId = cryptoId.toLowerCase();

  if (tickerMap[normalizedId]) {
    normalizedId = tickerMap[normalizedId];
  }

  try {
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/simple/price?ids=${normalizedId}&vs_currencies=usd`,
    );

    const price = response.data[normalizedId]?.usd;

    if (!price) {
      throw new Error(`Could not find price for '${normalizedId}'.`);
    }

    return `The current price of ${normalizedId} is $${price} USD`;
  } catch (error: any) {
    if (error.message.includes('Could not find price')) {
      throw error;
    }

    throw new Error('API Error: Could not connect to CoinGecko.');
  }
}
