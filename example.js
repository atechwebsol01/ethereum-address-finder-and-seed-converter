const { SeedPhraseConverter } = require('./seed-phrase-converter');

// Example mnemonic (DO NOT USE YOUR REAL SEED PHRASE)
const testMnemonic = "subway guilt diamond exchange huge follow tooth analyst maximum drift live planet";

try {
  // Convert to hex format (Bitcoin)
  const bitcoinKey = SeedPhraseConverter.convertMnemonicToKey(
    testMnemonic,
    'bitcoin',
    'hex'
  );
  console.log("Bitcoin private key (hex):", bitcoinKey.privateKey);
  
  // Convert to byte array format (Ethereum)
  const ethereumKey = SeedPhraseConverter.convertMnemonicToKey(
    testMnemonic,
    'ethereum',
    'array'
  );
  console.log("Ethereum private key (array first 5 bytes):", 
    ethereumKey.privateKey.slice(0, 5), "...");
  
  // Get full info including address
  const fullInfo = SeedPhraseConverter.convertMnemonicToKey(
    testMnemonic,
    'ethereum',
    'hex',
    { includeAddress: true, includePublicKey: true }
  );
  console.log("\nFull Ethereum info:");
  console.log("Derivation path:", fullInfo.path);
  console.log("Private key:", fullInfo.privateKey);
  console.log("Public key:", fullInfo.publicKey);
  console.log("Ethereum address:", fullInfo.address);
} catch (error) {
  console.error("Error:", error.message);
}
