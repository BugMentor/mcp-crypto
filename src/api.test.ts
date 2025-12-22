import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { fetchCryptoPrice } from './api.js';

// Mock axios module to intercept HTTP requests
vi.mock('axios');

describe('Crypto API Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return the price formatted correctly for a valid coin', async () => {
    // Mock successful response for bitcoin
    (axios.get as any).mockResolvedValue({
      data: {
        bitcoin: { usd: 50000 },
      },
    });

    const result = await fetchCryptoPrice('bitcoin');

    // Verify correct URL was called
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('ids=bitcoin'));
    // Verify output format
    expect(result).toBe('The current price of bitcoin is $50000 USD');
  });

  it('should handle ticker mapping correctly (BTC -> bitcoin)', async () => {
    (axios.get as any).mockResolvedValue({
      data: {
        bitcoin: { usd: 50000 },
      },
    });

    await fetchCryptoPrice('BTC');

    // Internal logic should convert BTC to bitcoin before calling API
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('ids=bitcoin'));
  });

  it('should throw an error if the coin is not found in response', async () => {
    (axios.get as any).mockResolvedValue({
      data: {}, // Empty response or coin not found
    });

    await expect(fetchCryptoPrice('fakecoin')).rejects.toThrow("Could not find price for 'fakecoin'");
  });

  it('should handle API network errors gracefully', async () => {
    (axios.get as any).mockRejectedValue(new Error('Network Error'));

    await expect(fetchCryptoPrice('bitcoin')).rejects.toThrow('API Error: Could not connect to CoinGecko.');
  });
});
