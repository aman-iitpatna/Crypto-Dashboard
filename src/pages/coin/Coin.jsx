import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CoinContext } from '../../context/CoinContext';
import LineChart from '../../components/lineChart/LineChart';
import './Coin.css'

const Coin = () => {

  const { coinId } = useParams();
  const [coinData, setCoinData] = useState();
  const [historicalData, setHistoricalData] = useState();
  const [error, setError] = useState('');
  const { currency } = useContext(CoinContext);

  useEffect(() => {

    const apiKey = import.meta.env.VITE_API_KEY;
    const controller = new AbortController();

    const fetchData = async () => {
      setCoinData(undefined);
      setHistoricalData(undefined);
      setError('');

      const options = {
        headers: {
          'x-cg-demo-api-key': apiKey,
        },
        signal: controller.signal,
      };

      try {
        const [coinResponse, historyResponse] = await Promise.all([
          fetch(`https://api.coingecko.com/api/v3/coins/${coinId}`, options),
          fetch(`https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=${currency.name}&days=10&interval=daily`, options),
        ]);

        if (!coinResponse.ok || !historyResponse.ok) {
          throw new Error(`Coin data request failed (${coinResponse.status}/${historyResponse.status}).`);
        }

        const [coin, history] = await Promise.all([
          coinResponse.json(),
          historyResponse.json(),
        ]);

        if (!coin.image?.large || !coin.market_data || !Array.isArray(history.prices)) {
          throw new Error('The API returned incomplete coin data. Please try again later.');
        }

        setCoinData(coin);
        setHistoricalData(history);
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          console.error(fetchError);
          setError(fetchError.message);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, [coinId, currency.name]);

  if (error) {
    return <p className="coin-error" role="alert">{error}</p>;
  }

  if (coinData && historicalData) {
    return (
      <div className='coin'>
        <div className='coin-name'>
          <img src={coinData.image.large} alt="" />
          <p><b>{coinData.name} ({coinData.symbol.toUpperCase()})</b></p>
        </div>
        <div className="coin-chart">
          <LineChart historicalData= {historicalData}/>
        </div>

        <div className='coin-info'>
          <ul>
            <li>Crypto Market Rank</li>
            <li>{coinData.market_cap_rank}</li>
          </ul>
          <ul>
            <li>Current Price</li>
            <li>{currency.symbol} {coinData.market_data.current_price[currency.name].toLocaleString()}</li>
          </ul>
          <ul>
            <li>Market Cap</li>
            <li>{currency.symbol} {coinData.market_data.market_cap[currency.name].toLocaleString()}</li>
          </ul>
          <ul>
            <li>24 Hour High</li>
            <li>{currency.symbol} {coinData.market_data.high_24h[currency.name].toLocaleString()}</li>
          </ul>
          <ul>
            <li>24 Hour Low</li>
            <li>{currency.symbol} {coinData.market_data.low_24h[currency.name].toLocaleString()}</li>
          </ul>
        </div>
      </div>
    )
  } else {
    return (
      <div className='spinner' role="status" aria-label="Loading coin data">
        <div className='spin'></div>
      </div>
    )
  }


}

export default Coin
