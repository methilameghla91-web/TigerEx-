'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChartBarIcon, 
  CurrencyDollarIcon, 
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ClockIcon,
  BoltIcon,
  StarIcon,
  Cog6ToothIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { 
  StarIcon as StarIconSolid,
  BoltIcon as BoltIconSolid 
} from '@heroicons/react/24/solid';
import { useWebSocket } from '../hooks/useWebSocket';
import { useTradingStore } from '../store/tradingStore';
import { formatNumber, formatPrice, formatPercentage } from '../utils/formatters';
import { TradingChart } from './TradingChart';
import { OrderBook } from './OrderBook';
import { OrderForm } from './OrderForm';
import { RecentTrades } from './RecentTrades';
import { PositionsPanel } from './PositionsPanel';
import { WalletBalance } from './WalletBalance';
import { MarketSelector } from './MarketSelector';
import { TradingViewWidget } from './TradingViewWidget';
import { AITradingAssistant } from './AITradingAssistant';
import { CopyTradingPanel } from './CopyTradingPanel';
import { DeFiIntegration } from './DeFiIntegration';
import { OptionsTrading } from './OptionsTrading';
import { FuturesTrading } from './FuturesTrading';
import { toast } from 'react-hot-toast';
import clsx from 'clsx';

interface TradingInterfaceProps {
  symbol?: string;
  tradingMode?: 'spot' | 'futures' | 'options' | 'margin';
  layout?: 'standard' | 'advanced' | 'mobile';
}

interface MarketData {
  symbol: string;
  price: number;
  change24h: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  bid: number;
  ask: number;
  lastUpdate: string;
}

interface OrderBookEntry {
  price: number;
  quantity: number;
  total: number;
}

interface Trade {
  id: string;
  price: number;
  quantity: number;
  side: 'buy' | 'sell';
  timestamp: string;
}

export const TradingInterface: React.FC<TradingInterfaceProps> = ({
  symbol = 'BTCUSDT',
  tradingMode = 'spot',
  layout = 'standard'
}) => {
  // State management
  const [selectedSymbol, setSelectedSymbol] = useState(symbol);
  const [currentTradingMode, setCurrentTradingMode] = useState(tradingMode);
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [orderBook, setOrderBook] = useState<{
    bids: OrderBookEntry[];
    asks: OrderBookEntry[];
  }>({ bids: [], asks: [] });
  const [recentTrades, setRecentTrades] = useState<Trade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [activePanel, setActivePanel] = useState<'orders' | 'positions' | 'history' | 'ai' | 'copy' | 'defi'>('orders');

  // Zustand store
  const {
    currentPrice,
    priceChange,
    volume,
    isConnected,
    orders,
    positions,
    balance,
    updateMarketData,
    addOrder,
    updatePosition
  } = useTradingStore();

  // WebSocket connection for real-time data
  const { isConnected: wsConnected, sendMessage } = useWebSocket({
    url: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080',
    onMessage: useCallback((data: any) => {
      try {
        const message = JSON.parse(data);
        
        switch (message.type) {
          case 'market_data':
            setMarketData(message.data);
            updateMarketData(message.data);
            break;
          case 'order_book':
            setOrderBook(message.data);
            break;
          case 'trade':
            setRecentTrades(prev => [message.data, ...prev.slice(0, 99)]);
            break;
          case 'order_update':
            // Handle order updates
            break;
          case 'position_update':
            updatePosition(message.data);
            break;
          default:
            console.log('Unknown message type:', message.type);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    }, [updateMarketData, updatePosition]),
    onConnect: useCallback(() => {
      // Subscribe to market data
      sendMessage({
        type: 'subscribe',
        channels: [`market_data_${selectedSymbol}`, `order_book_${selectedSymbol}`, `trades_${selectedSymbol}`]
      });
    }, [selectedSymbol, sendMessage])
  });

  // Subscribe to symbol changes
  useEffect(() => {
    if (wsConnected) {
      sendMessage({
        type: 'subscribe',
        channels: [`market_data_${selectedSymbol}`, `order_book_${selectedSymbol}`, `trades_${selectedSymbol}`]
      });
    }
  }, [selectedSymbol, wsConnected, sendMessage]);

  // Mock data initialization
  useEffect(() => {
    const initializeMockData = () => {
      // Mock market data
      const mockMarketData: MarketData = {
        symbol: selectedSymbol,
        price: 45000 + Math.random() * 1000,
        change24h: (Math.random() - 0.5) * 10,
        volume24h: 1250000 + Math.random() * 500000,
        high24h: 46000,
        low24h: 44000,
        bid: 44995,
        ask: 45005,
        lastUpdate: new Date().toISOString()
      };
      setMarketData(mockMarketData);

      // Mock order book
      const mockOrderBook = {
        bids: Array.from({ length: 20 }, (_, i) => ({
          price: 45000 - i * 5,
          quantity: Math.random() * 10,
          total: 0
        })),
        asks: Array.from({ length: 20 }, (_, i) => ({
          price: 45005 + i * 5,
          quantity: Math.random() * 10,
          total: 0
        }))
      };
      
      // Calculate totals
      let bidTotal = 0;
      mockOrderBook.bids.forEach(bid => {
        bidTotal += bid.quantity;
        bid.total = bidTotal;
      });
      
      let askTotal = 0;
      mockOrderBook.asks.forEach(ask => {
        askTotal += ask.quantity;
        ask.total = askTotal;
      });
      
      setOrderBook(mockOrderBook);

      // Mock recent trades
      const mockTrades: Trade[] = Array.from({ length: 50 }, (_, i) => ({
        id: `trade_${i}`,
        price: 45000 + (Math.random() - 0.5) * 100,
        quantity: Math.random() * 5,
        side: Math.random() > 0.5 ? 'buy' : 'sell',
        timestamp: new Date(Date.now() - i * 1000).toISOString()
      }));
      setRecentTrades(mockTrades);

      setIsLoading(false);
    };

    initializeMockData();
  }, [selectedSymbol]);

  // Handle symbol change
  const handleSymbolChange = useCallback((newSymbol: string) => {
    setSelectedSymbol(newSymbol);
    setIsLoading(true);
  }, []);

  // Handle trading mode change
  const handleTradingModeChange = useCallback((mode: typeof currentTradingMode) => {
    setCurrentTradingMode(mode);
    toast.success(`Switched to ${mode.toUpperCase()} trading`);
  }, []);

  // Handle favorite toggle
  const handleFavoriteToggle = useCallback(() => {
    setIsFavorite(prev => !prev);
    toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
  }, [isFavorite]);

  // Memoized calculations
  const priceChangeColor = useMemo(() => {
    if (!marketData) return 'text-gray-500';
    return marketData.change24h >= 0 ? 'text-green-500' : 'text-red-500';
  }, [marketData?.change24h]);

  const priceChangeIcon = useMemo(() => {
    if (!marketData) return null;
    return marketData.change24h >= 0 ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;
  }, [marketData?.change24h]);

  // Render loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
          <p className="text-white mt-4">Loading TigerEx Ultimate...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Market Info */}
          <div className="flex items-center space-x-6">
            <MarketSelector
              selectedSymbol={selectedSymbol}
              onSymbolChange={handleSymbolChange}
            />
            
            {marketData && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl font-bold">
                    ${formatPrice(marketData.price)}
                  </span>
                  <button
                    onClick={handleFavoriteToggle}
                    className="text-yellow-400 hover:text-yellow-300 transition-colors"
                  >
                    {isFavorite ? (
                      <StarIconSolid className="h-5 w-5" />
                    ) : (
                      <StarIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>
                
                <div className={clsx('flex items-center space-x-1', priceChangeColor)}>
                  {priceChangeIcon && (
                    <priceChangeIcon className="h-4 w-4" />
                  )}
                  <span className="font-medium">
                    {formatPercentage(marketData.change24h)}
                  </span>
                </div>
                
                <div className="text-sm text-gray-400">
                  <span>24h Vol: </span>
                  <span className="text-white">{formatNumber(marketData.volume24h)} USDT</span>
                </div>
                
                <div className="text-sm text-gray-400">
                  <span>H: </span>
                  <span className="text-green-400">${formatPrice(marketData.high24h)}</span>
                  <span className="mx-2">L: </span>
                  <span className="text-red-400">${formatPrice(marketData.low24h)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Trading Mode Selector */}
          <div className="flex items-center space-x-2">
            {['spot', 'futures', 'options', 'margin'].map((mode) => (
              <button
                key={mode}
                onClick={() => handleTradingModeChange(mode as typeof currentTradingMode)}
                className={clsx(
                  'px-3 py-1 rounded-md text-sm font-medium transition-colors',
                  currentTradingMode === mode
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                )}
              >
                {mode.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Connection Status */}
          <div className="flex items-center space-x-4">
            <div className={clsx(
              'flex items-center space-x-2 px-3 py-1 rounded-full text-sm',
              wsConnected ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'
            )}>
              <div className={clsx(
                'w-2 h-2 rounded-full',
                wsConnected ? 'bg-green-400' : 'bg-red-400'
              )} />
              <span>{wsConnected ? 'Connected' : 'Disconnected'}</span>
            </div>
            
            <button
              onClick={() => setShowAIAssistant(true)}
              className="flex items-center space-x-2 px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded-md transition-colors"
            >
              <BoltIconSolid className="h-4 w-4" />
              <span>AI Assistant</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Trading Interface */}
      <div className="flex h-[calc(100vh-80px)]">
        {/* Left Panel - Chart and Trading */}
        <div className="flex-1 flex flex-col">
          {/* Chart */}
          <div className="flex-1 bg-gray-800 border-r border-gray-700">
            {currentTradingMode === 'spot' && (
              <TradingChart symbol={selectedSymbol} />
            )}
            {currentTradingMode === 'futures' && (
              <FuturesTrading symbol={selectedSymbol} />
            )}
            {currentTradingMode === 'options' && (
              <OptionsTrading symbol={selectedSymbol} />
            )}
            {currentTradingMode === 'margin' && (
              <TradingChart symbol={selectedSymbol} showMarginInfo />
            )}
          </div>

          {/* Bottom Panel Tabs */}
          <div className="h-80 bg-gray-800 border-t border-gray-700">
            <div className="flex border-b border-gray-700">
              {[
                { key: 'orders', label: 'Open Orders', icon: ClockIcon },
                { key: 'positions', label: 'Positions', icon: ChartBarIcon },
                { key: 'history', label: 'Trade History', icon: InformationCircleIcon },
                { key: 'ai', label: 'AI Trading', icon: BoltIcon },
                { key: 'copy', label: 'Copy Trading', icon: StarIcon },
                { key: 'defi', label: 'DeFi', icon: CurrencyDollarIcon }
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActivePanel(key as typeof activePanel)}
                  className={clsx(
                    'flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors',
                    activePanel === key
                      ? 'text-blue-400 border-b-2 border-blue-400'
                      : 'text-gray-400 hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="p-4 h-full overflow-auto">
              <AnimatePresence mode="wait">
                {activePanel === 'orders' && (
                  <motion.div
                    key="orders"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PositionsPanel type="orders" />
                  </motion.div>
                )}
                {activePanel === 'positions' && (
                  <motion.div
                    key="positions"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PositionsPanel type="positions" />
                  </motion.div>
                )}
                {activePanel === 'history' && (
                  <motion.div
                    key="history"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PositionsPanel type="history" />
                  </motion.div>
                )}
                {activePanel === 'ai' && (
                  <motion.div
                    key="ai"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <AITradingAssistant symbol={selectedSymbol} />
                  </motion.div>
                )}
                {activePanel === 'copy' && (
                  <motion.div
                    key="copy"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <CopyTradingPanel />
                  </motion.div>
                )}
                {activePanel === 'defi' && (
                  <motion.div
                    key="defi"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <DeFiIntegration />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-80 flex flex-col bg-gray-800">
          {/* Order Form */}
          <div className="p-4 border-b border-gray-700">
            <OrderForm
              symbol={selectedSymbol}
              currentPrice={marketData?.price || 0}
              tradingMode={currentTradingMode}
            />
          </div>

          {/* Order Book */}
          <div className="flex-1 p-4 border-b border-gray-700">
            <OrderBook
              bids={orderBook.bids}
              asks={orderBook.asks}
              currentPrice={marketData?.price || 0}
            />
          </div>

          {/* Recent Trades */}
          <div className="h-64 p-4">
            <RecentTrades trades={recentTrades} />
          </div>
        </div>
      </div>

      {/* AI Assistant Modal */}
      <AnimatePresence>
        {showAIAssistant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setShowAIAssistant(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-800 rounded-lg p-6 w-full max-w-4xl h-3/4 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">AI Trading Assistant</h2>
                <button
                  onClick={() => setShowAIAssistant(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ×
                </button>
              </div>
              <AITradingAssistant symbol={selectedSymbol} fullScreen />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TradingInterface;