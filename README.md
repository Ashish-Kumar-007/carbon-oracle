# Carbon Oracle 🌱

A lightweight oracle dApp that uses Pyth data feeds to fetch real-time carbon credit prices and track emissions data flow. Built with Next.js, Hardhat, and EVVM integration for fast price updates.

## ✨ Features

- **Real-time Carbon Credit Prices**: Live price feeds from Pyth Network for VERRA, Gold Standard, and other carbon credit types
- **Emissions Tracking**: Track your carbon footprint and offset credits
- **Automated Trading Strategies**: Set up automated carbon credit purchases with EVVM executor
- **Beautiful Dashboard**: Modern, responsive UI with live data visualization
- **Fast Price Updates**: EVVM integration for high-frequency price updates
- **Smart Contract Integration**: Deploy and interact with carbon credit oracles on-chain
- **React 19 Performance**: Latest React features with optimized rendering
- **Next.js 15 Features**: App Router, Server Components, and advanced optimizations
- **PWA Support**: Install as a Progressive Web App
- **Enhanced Security**: Built-in security headers and CSP protection
- **SEO Optimized**: Sitemap, robots.txt, and meta tags for better discoverability

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/carbon-oracle.git
   cd carbon-oracle
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Edit `.env.local` with your configuration:
   ```env
   # Network Configuration
   SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
   PRIVATE_KEY=your_private_key_here
   
   # Pyth Network Configuration
   NEXT_PUBLIC_PYTH_PRICE_SERVICE_URL=https://hermes.pyth.network
   
   # EVVM Configuration
   EVVM_RPC_URL=your_evvm_rpc_url
   EVVM_PRIVATE_KEY=your_evvm_private_key
   ```

4. **Compile and deploy smart contracts**
   ```bash
   npm run compile
   npm run deploy
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Architecture

### Smart Contracts

- **CarbonOracle.sol**: Main oracle contract for carbon credit price data
- **EVVMExecutor.sol**: EVVM executor for automated trading and fast price updates

### Frontend

- **Next.js 15**: Latest React framework with App Router and React 19
- **React 19**: Latest React with improved performance and features
- **Tailwind CSS**: Utility-first CSS framework
- **TypeScript 5.7**: Latest type-safe development
- **Real-time Updates**: Live price feeds and emissions tracking
- **PWA Support**: Progressive Web App capabilities

### Integration

- **Pyth Network**: Real-time price feeds for carbon credits
- **EVVM**: High-frequency price updates and automated execution
- **Ethereum**: Smart contract deployment and interaction

## 📊 Dashboard Features

### Price Monitoring
- Live carbon credit prices from Pyth Network
- Price charts and historical data
- Confidence intervals and price validation
- Real-time price updates

### Emissions Tracking
- Track total carbon emissions
- Monitor offset credit purchases
- Calculate net emissions
- Visual progress tracking

### Trading Strategies
- Create automated trading strategies
- Set target prices and amounts
- Monitor strategy performance
- Execute trades automatically

### Analytics
- Price trend analysis
- Market insights
- Performance metrics
- Historical data visualization

## 🔧 Development

### Available Scripts

```bash
# Frontend development
npm run dev          # Start Next.js development server
npm run build        # Build for production
npm run start        # Start production server

# Smart contracts (Hardhat v3)
npm run compile      # Compile contracts
npm run test         # Run tests
npm run test:gas     # Run tests with gas reporting
npm run coverage     # Run test coverage
npm run deploy       # Deploy contracts locally
npm run deploy:sepolia # Deploy to Sepolia testnet
npm run deploy:mainnet # Deploy to mainnet
npm run verify       # Verify contracts on Etherscan
npm run node         # Start local Hardhat node
npm run clean        # Clean build artifacts
npm run size         # Check contract sizes
npm run flatten      # Flatten contracts
```

### Project Structure

```
carbon-oracle/
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ui/               # UI components
│   ├── CarbonPriceCard.tsx
│   ├── EmissionsTracker.tsx
│   ├── TradingStrategies.tsx
│   └── PriceChart.tsx
├── contracts/            # Smart contracts
│   ├── CarbonOracle.sol
│   └── EVVMExecutor.sol
├── lib/                  # Utilities and services
│   ├── pyth-service.ts   # Pyth Network integration
│   ├── evvm-executor.ts  # EVVM executor service
│   └── utils.ts          # Utility functions
├── scripts/              # Deployment scripts
│   └── deploy.js
├── test/                 # Test files
│   └── CarbonOracle.test.js
└── README.md
```

## 🌐 Deployment

### Smart Contracts

1. **Deploy to local network**
   ```bash
   npm run node
   npm run deploy
   ```

2. **Deploy to testnet**
   ```bash
   # Update hardhat.config.js with your network configuration
   npm run deploy
   ```

### Frontend

1. **Build for production**
   ```bash
   npm run build
   ```

2. **Deploy to Vercel**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy
   vercel
   ```

## 🔗 Integration

### Pyth Network

The dApp integrates with Pyth Network for real-time carbon credit price feeds:

```typescript
import { pythService } from '@/lib/pyth-service'

// Get current price
const price = await pythService.getCarbonCreditPrice('VERRA')

// Subscribe to updates
const unsubscribe = await pythService.subscribeToPriceUpdates(
  'VERRA',
  (price) => console.log('New price:', price)
)
```

### EVVM Executor

Automated trading and fast price updates:

```typescript
import { createEVVMExecutor } from '@/lib/evvm-executor'

const executor = createEVVMExecutor({
  rpcUrl: process.env.EVVM_RPC_URL,
  privateKey: process.env.EVVM_PRIVATE_KEY,
  contractAddress: '0x...'
})

await executor.start()
```

## 🧪 Testing

Run the test suite:

```bash
npm run test
```

The tests cover:
- Smart contract functionality
- Price feed integration
- Emissions tracking
- Trading strategies

## 📈 Performance

- **Fast Price Updates**: EVVM integration for sub-second price updates
- **Real-time Dashboard**: Live data visualization with WebSocket connections
- **Optimized Smart Contracts**: Gas-efficient contract design
- **Responsive UI**: Mobile-first design with Tailwind CSS

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Pyth Network](https://pyth.network/) for real-time price feeds
- [EVVM](https://evvm.dev/) for fast execution
- [OpenZeppelin](https://openzeppelin.com/) for smart contract libraries
- [Next.js](https://nextjs.org/) for the React framework
- [Tailwind CSS](https://tailwindcss.com/) for styling

## 📞 Support

- GitHub Issues: [Create an issue](https://github.com/your-username/carbon-oracle/issues)
- Documentation: [Read the docs](https://carbon-oracle.vercel.app/docs)
- Community: [Join our Discord](https://discord.gg/carbon-oracle)

---

**Carbon Oracle** - Making carbon markets more transparent and accessible through blockchain technology. 🌱⚡
