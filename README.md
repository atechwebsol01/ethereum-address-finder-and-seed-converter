# Ethereum Address Finder

This tool helps you find all possible Ethereum addresses derived from a BIP39 seed phrase (mnemonic) using common wallet derivation paths. It is useful for recovering wallets or verifying which address belongs to a seed phrase.

## Features
- Tries multiple standard and alternative Ethereum derivation paths
- Finds all possible addresses for a given seed phrase
- Finds the derivation path for a specific Ethereum address
- Supports optional BIP39 passphrase
- No hardcoded addresses or sensitive data in the codebase

## Usage

### 1. Find all possible addresses
```
node ethereum-address-finder.js "your seed phrase" [passphrase]
```

### 2. Find derivation path for a specific address
```
node ethereum-address-finder.js "your seed phrase" 0xYourEthereumAddress [passphrase]
```

- Replace `"your seed phrase"` with your actual 12/24-word mnemonic.
- Replace `0xYourEthereumAddress` with the Ethereum address you want to check.
- `[passphrase]` is optional (leave blank if not used).

## Security
- **Never share your seed phrase or private keys.**
- This tool does not store or transmit any sensitive information.
- Review the code before use and run it only on trusted machines.

## License
MIT
