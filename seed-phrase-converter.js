/**
 * Seed Phrase to Private Key Converter
 * 
 * This script provides utilities to convert a BIP39 seed phrase (mnemonic)
 * to various private key formats used in cryptocurrencies.
 * 
 * Features:
 * - Convert BIP39 mnemonic to seed
 * - Generate private keys using BIP32/BIP44 derivation paths
 * - Convert private keys to various formats (Hex, WIF, Byte Array, etc.)
 * - Support for multiple cryptocurrencies (Bitcoin, Ethereum, etc.)
 * 
 * Dependencies:
 * - bip39: For mnemonic to seed conversion
 * - hdkey: For BIP32 HD key derivation
 * - crypto: For cryptographic operations
 * 
 * Usage:
 * npm install bip39 hdkey crypto-browserify
 */

// Required dependencies (for Node.js)
// In a browser environment, you'd need to use compatible libraries
const bip39 = require('bip39');
const HDKey = require('hdkey');
const crypto = require('crypto');

class SeedPhraseConverter {
  /**
   * Convert a BIP39 mnemonic phrase to a seed
   * @param {string} mnemonic - BIP39 mnemonic phrase (12, 15, 18, 21, or 24 words)
   * @param {string} passphrase - Optional passphrase for additional security
   * @returns {Buffer} - The derived seed as a buffer
   */
  static mnemonicToSeed(mnemonic, passphrase = '') {
    // Validate mnemonic
    if (!bip39.validateMnemonic(mnemonic)) {
      throw new Error('Invalid mnemonic phrase');
    }
    
    // Convert mnemonic to seed (synchronous version)
    return bip39.mnemonicToSeedSync(mnemonic, passphrase);
  }
  
  /**
   * Derive a private key from a seed using BIP32/BIP44 derivation path
   * @param {Buffer} seed - Seed buffer derived from mnemonic
   * @param {string} path - Derivation path (e.g., "m/44'/0'/0'/0/0" for Bitcoin)
   * @returns {Object} - Object containing privateKey, publicKey, and chainCode
   */
  static deriveKeyFromSeed(seed, path) {
    const hdkey = HDKey.fromMasterSeed(seed);
    const childKey = hdkey.derive(path);
    
    return {
      privateKey: childKey.privateKey,
      publicKey: childKey.publicKey,
      chainCode: childKey.chainCode
    };
  }
  
  /**
   * Get preset derivation paths for common cryptocurrencies
   * @param {string} coin - Cryptocurrency name (bitcoin, ethereum, etc.)
   * @param {number} account - Account index (default: 0)
   * @param {number} change - Change address (0: external, 1: internal/change)
   * @param {number} addressIndex - Address index
   * @returns {string} - Derivation path
   */
  static getDerivationPath(coin, account = 0, change = 0, addressIndex = 0) {
    const paths = {
      bitcoin: `m/44'/0'/${account}'/${change}/${addressIndex}`,
      ethereum: `m/44'/60'/${account}'/${change}/${addressIndex}`,
      litecoin: `m/44'/2'/${account}'/${change}/${addressIndex}`,
      // Add more coins as needed
    };
    
    coin = coin.toLowerCase();
    if (!paths[coin]) {
      throw new Error(`Derivation path not defined for ${coin}`);
    }
    
    return paths[coin];
  }
  
  /**
   * Convert private key to various formats
   * @param {Buffer} privateKey - Private key buffer
   * @param {string} format - Output format (hex, wif, array, etc.)
   * @param {Object} options - Additional options for formatting
   * @returns {string|Array} - Formatted private key
   */
  static formatPrivateKey(privateKey, format, options = {}) {
    const { 
      network = 'mainnet',
      compression = true,
      byteArrayFormat = 'decimal'
    } = options;
    
    switch (format.toLowerCase()) {
      case 'hex':
        return privateKey.toString('hex');
        
      case 'array':
        const byteArray = Array.from(privateKey);
        
        // Format array elements based on requested format
        switch (byteArrayFormat) {
          case 'hex':
            return byteArray.map(b => '0x' + b.toString(16).padStart(2, '0'));
          case 'binary':
            return byteArray.map(b => '0b' + b.toString(2).padStart(8, '0'));
          case 'decimal':
          default:
            return byteArray;
        }
        
      case 'wif': 
        // WIF encoding for Bitcoin and compatible coins
        // Add WIF implementation here (requires additional libraries)
        throw new Error('WIF format requires additional dependencies');
        
      case 'base64':
        return privateKey.toString('base64');
        
      case 'binary':
        return Array.from(privateKey)
          .map(byte => byte.toString(2).padStart(8, '0'))
          .join('');
          
      case 'buffer':
        return privateKey;
        
      default:
        throw new Error(`Unsupported output format: ${format}`);
    }
  }
  
  /**
   * Generate an Ethereum address from public key
   * @param {Buffer} publicKey - Public key buffer
   * @returns {string} - Ethereum address (with 0x prefix)
   */
  static getEthereumAddress(publicKey) {
    // Remove the first byte (0x04 which indicates uncompressed key)
    const publicKeyWithoutPrefix = publicKey.slice(1);
    
    // Keccak-256 hash of public key
    const hash = crypto.createHash('sha3-256').update(publicKeyWithoutPrefix).digest();
    
    // Take the last 20 bytes and add 0x prefix
    return '0x' + hash.slice(-20).toString('hex');
  }
  
  /**
   * Generate a Bitcoin address from public key
   * @param {Buffer} publicKey - Public key buffer
   * @param {boolean} compressed - Whether to use compressed public key
   * @returns {string} - Bitcoin address
   */
  static getBitcoinAddress(publicKey, compressed = true) {
    // Bitcoin address generation requires additional libraries
    // This is a simplified version and won't generate valid addresses
    const hash = crypto.createHash('sha256').update(publicKey).digest();
    const ripemd160Hash = crypto.createHash('ripemd160').update(hash).digest();
    
    // For complete implementation, you need to add version byte, checksum, and Base58 encoding
    return ripemd160Hash.toString('hex');
  }
  
  /**
   * All-in-one function to go from mnemonic to formatted private key
   * @param {string} mnemonic - BIP39 mnemonic phrase
   * @param {string} coin - Cryptocurrency (bitcoin, ethereum, etc.)
   * @param {string} outputFormat - Desired output format for private key
   * @param {Object} options - Additional options
   * @returns {Object} - Object containing formatted private key and derived data
   */
  static convertMnemonicToKey(mnemonic, coin, outputFormat, options = {}) {
    const {
      passphrase = '',
      account = 0,
      change = 0,
      addressIndex = 0,
      includePublicKey = false,
      includeAddress = false,
      customPath = null
    } = options;
    
    // Generate seed from mnemonic
    const seed = this.mnemonicToSeed(mnemonic, passphrase);
    
    // Get derivation path (either custom or from presets)
    const path = customPath || this.getDerivationPath(coin, account, change, addressIndex);
    
    // Derive key using path
    const { privateKey, publicKey, chainCode } = this.deriveKeyFromSeed(seed, path);
    
    // Format result
    const result = {
      path,
      privateKey: this.formatPrivateKey(privateKey, outputFormat, options)
    };
    
    // Add additional data if requested
    if (includePublicKey) {
      result.publicKey = publicKey.toString('hex');
    }
    
    if (includeAddress) {
      if (coin.toLowerCase() === 'ethereum') {
        result.address = this.getEthereumAddress(publicKey);
      } else if (coin.toLowerCase() === 'bitcoin') {
        result.address = this.getBitcoinAddress(publicKey);
      }
    }
    
    return result;
  }
  
  /**
   * Generate a random mnemonic phrase
   * @param {number} strength - Entropy strength (128, 160, 192, 224, 256)
   * @returns {string} - BIP39 mnemonic phrase
   */
  static generateMnemonic(strength = 128) {
    return bip39.generateMnemonic(strength);
  }
}

// Example usage
function runExamples() {
  try {
    console.log("=== Seed Phrase Converter Examples ===\n");
    
    // Example mnemonic (NEVER USE THIS IN PRODUCTION - it's just an example)
    const exampleMnemonic = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
    console.log("Example mnemonic:", exampleMnemonic);
    
    // Convert to seed
    const seed = SeedPhraseConverter.mnemonicToSeed(exampleMnemonic);
    console.log("\nSeed (hex):", seed.toString('hex'));
    
    // Derive Bitcoin private key
    console.log("\n=== Bitcoin Derivation ===");
    const bitcoinResult = SeedPhraseConverter.convertMnemonicToKey(
      exampleMnemonic, 
      'bitcoin', 
      'hex', 
      { includeAddress: true }
    );
    console.log("Path:", bitcoinResult.path);
    console.log("Private Key (hex):", bitcoinResult.privateKey);
    console.log("Address:", bitcoinResult.address);
    
    // Derive Ethereum private key
    console.log("\n=== Ethereum Derivation ===");
    const ethereumResult = SeedPhraseConverter.convertMnemonicToKey(
      exampleMnemonic, 
      'ethereum', 
      'array',
      { 
        includeAddress: true,
        byteArrayFormat: 'hex' 
      }
    );
    console.log("Path:", ethereumResult.path);
    console.log("Private Key (byte array):", ethereumResult.privateKey.slice(0, 5).join(', ') + "...");
    console.log("Address:", ethereumResult.address);
    
    // Generate a new random mnemonic
    console.log("\n=== Generate New Mnemonic ===");
    const newMnemonic = SeedPhraseConverter.generateMnemonic();
    console.log("New random mnemonic:", newMnemonic);
    
  } catch (error) {
    console.error("Error:", error.message);
  }
}

// Run examples if in Node.js environment
if (typeof require !== 'undefined' && require.main === module) {
  runExamples();
}

// Export for module usage
if (typeof module !== 'undefined') {
  module.exports = { SeedPhraseConverter };
}

// For browser usage
if (typeof window !== 'undefined') {
  window.SeedPhraseConverter = SeedPhraseConverter;
}