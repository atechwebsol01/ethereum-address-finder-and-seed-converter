/**
 * Ethereum Address Finder
 * 
 * This script tries multiple common derivation paths used by different wallets
 * to help you find the correct Ethereum address associated with your seed phrase.
 * 
 * This is useful when the default derivation path doesn't match your wallet's address.
 */

const bip39 = require('bip39');
const HDKey = require('hdkey');
const crypto = require('crypto');
const { createHash } = require('crypto');

// Common Ethereum derivation paths used by different wallets
const ETHEREUM_DERIVATION_PATHS = [
  // Ethereum standard paths
  `m/44'/60'/0'/0/0`,     // Standard ETH - MetaMask, MEW, most wallets (first address)
  `m/44'/60'/0'/0/1`,     // Standard ETH - Second address
  `m/44'/60'/0'/0/2`,     // Standard ETH - Third address
  
  // Ledger Live
  `m/44'/60'/0'/0`,       // Ledger Live - First address
  `m/44'/60'/1'/0/0`,     // Ledger Live - Second account
  `m/44'/60'/2'/0/0`,     // Ledger Live - Third account
  
  // Ledger Legacy
  `m/44'/60'/0'`,         // Ledger Legacy
  
  // Trezor
  `m/44'/60'/0'/0`,       // Trezor - First address
  
  // Other standards
  `m/44'/60'/0`,          // Some wallets use this format
  `m/44'/60'/0/0`,        // Some wallets use this format
  `m/44'/60'/0/0/0`,      // Some wallets use this format
  
  // Ethereum alternative derivation
  `m/84'/60'/0'/0/0`,     // Some newer wallets
  `m/49'/60'/0'/0/0`,     // Some wallets, alternative scheme
  
  // Legacy ETC paths (some wallets use these for ETH also)
  `m/44'/61'/0'/0/0`,     // Ethereum Classic path (sometimes used for ETH)
];

/**
 * Convert a public key to an Ethereum address
 * @param {Buffer} publicKey - The public key buffer
 * @returns {string} - The Ethereum address with 0x prefix
 */
function publicKeyToEthAddress(publicKey) {
  // Remove the first byte (0x04 which indicates uncompressed key)
  const publicKeyWithoutPrefix = publicKey.slice(1);
  
  // Keccak-256 hash of public key
  const hash = createHash('sha3-256').update(publicKeyWithoutPrefix).digest();
  
  // Take the last 20 bytes and add 0x prefix
  return '0x' + hash.slice(-20).toString('hex');
}

/**
 * Derive a key from a seed using a specific derivation path
 * @param {Buffer} seed - The seed buffer
 * @param {string} path - The derivation path
 * @returns {Object} - Object with private key, public key, and path
 */
function deriveKeyFromPath(seed, path) {
  try {
    const hdkey = HDKey.fromMasterSeed(seed);
    const childKey = hdkey.derive(path);
    
    return {
      path,
      privateKey: childKey.privateKey,
      publicKey: childKey.publicKey,
      address: publicKeyToEthAddress(childKey.publicKey)
    };
  } catch (error) {
    return {
      path,
      error: error.message
    };
  }
}

/**
 * Find Ethereum addresses from a mnemonic by trying multiple derivation paths
 * @param {string} mnemonic - The BIP39 mnemonic (seed phrase)
 * @param {string} passphrase - Optional BIP39 passphrase
 * @returns {Array} - Array of derived addresses with their paths
 */
function findEthereumAddresses(mnemonic, passphrase = '') {
  // Validate mnemonic
  if (!bip39.validateMnemonic(mnemonic)) {
    throw new Error('Invalid mnemonic phrase');
  }
  
  // Convert mnemonic to seed
  const seed = bip39.mnemonicToSeedSync(mnemonic, passphrase);
  
  // Try all common derivation paths
  const results = ETHEREUM_DERIVATION_PATHS.map(path => {
    return deriveKeyFromPath(seed, path);
  });
  
  return results;
}

/**
 * Look for a specific Ethereum address among all derivation paths
 * @param {string} mnemonic - The BIP39 mnemonic (seed phrase)
 * @param {string} targetAddress - The address to look for (with or without 0x prefix)
 * @param {string} passphrase - Optional BIP39 passphrase
 * @returns {Object|null} - Matching key details or null if not found
 */
function findMatchingDerivationPath(mnemonic, targetAddress, passphrase = '') {
  // Normalize target address (ensure 0x prefix and lowercase)
  targetAddress = targetAddress.toLowerCase();
  if (!targetAddress.startsWith('0x')) {
    targetAddress = '0x' + targetAddress;
  }
  
  // Get all possible addresses
  const allAddresses = findEthereumAddresses(mnemonic, passphrase);
  
  // Find a match
  const match = allAddresses.find(result => 
    result.address && result.address.toLowerCase() === targetAddress
  );
  
  return match || null;
}

/**
 * Find addresses for custom index range
 * @param {string} mnemonic - The BIP39 mnemonic
 * @param {string} basePath - Base path to use
 * @param {number} startIndex - Starting index
 * @param {number} endIndex - Ending index
 * @returns {Array} - Array of derived addresses
 */
function findAddressesInRange(mnemonic, basePath, startIndex, endIndex, passphrase = '') {
  const seed = bip39.mnemonicToSeedSync(mnemonic, passphrase);
  const results = [];
  
  for (let i = startIndex; i <= endIndex; i++) {
    // Replace the last index in the path
    const path = basePath.replace(/\d+$/, i);
    results.push(deriveKeyFromPath(seed, path));
  }
  
  return results;
}

// Example usage
if (require.main === module) {
  // This script can be used in two ways:
  
  // 1. Check multiple common derivation paths
  if (process.argv.length >= 3) {
    const mnemonic = process.argv[2];
    const passphrase = process.argv[3] || '';
    
    console.log("Finding possible Ethereum addresses for your seed phrase...\n");
    
    try {
      const results = findEthereumAddresses(mnemonic, passphrase);
      
      console.log("Possible Ethereum addresses derived from your seed phrase:");
      console.log("==========================================================");
      
      results.forEach(result => {
        if (result.error) {
          console.log(`${result.path}: Error - ${result.error}`);
        } else {
          console.log(`${result.path}: ${result.address}`);
          console.log(`   Private Key: ${result.privateKey.toString('hex')}`);
          console.log("   Private Key (Array):", Array.from(result.privateKey));
          console.log();
        }
      });
      
    } catch (error) {
      console.error("Error:", error.message);
    }
  } 
  // 2. Find matching path for a specific address
  else if (process.argv.length >= 4) {
    const mnemonic = process.argv[2];
    const targetAddress = process.argv[3];
    const passphrase = process.argv[4] || '';
    
    try {
      const match = findMatchingDerivationPath(mnemonic, targetAddress, passphrase);
      
      if (match) {
        console.log("Found matching derivation path!");
        console.log(`Path: ${match.path}`);
        console.log(`Address: ${match.address}`);
        console.log(`Private Key (hex): ${match.privateKey.toString('hex')}`);
        console.log("Private Key (array):", Array.from(match.privateKey));
      } else {
        console.log("No matching derivation path found for address", targetAddress);
        console.log("Try checking more derivation paths or verify your seed phrase is correct.");
      }
      
    } catch (error) {
      console.error("Error:", error.message);
    }
  } else {
    console.log("Usage:");
    console.log("1. Find all possible addresses:");
    console.log("   node ethereum-address-finder.js \"your seed phrase\" [passphrase]");
    console.log();
    console.log("2. Find derivation path for a specific address:");
    console.log("   node ethereum-address-finder.js \"your seed phrase\" 0xYourEthereumAddress [passphrase]");
  }
}

module.exports = {
  findEthereumAddresses,
  findMatchingDerivationPath,
  findAddressesInRange
};