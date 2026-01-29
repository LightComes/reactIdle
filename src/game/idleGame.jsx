import React, { useState, useEffect } from 'react';

const IdleGame = () => {
  const [gold, setGold] = useState(0);
  const [miners, setMiners] = useState(0);
  const minerCost = Math.floor(10 * Math.pow(1.15, miners));

  // 자동 생산 루프
  useEffect(() => {
    const timer = setInterval(() => {
      setGold(prev => prev + miners);
    }, 1000);
    return () => clearInterval(timer);
  }, [miners]);

  const buyMiner = () => {
    if (gold >= minerCost) {
      setGold(gold - minerCost);
      setMiners(miners + 1);
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h1>광부 키우기</h1>
      <p>보유 골드: {Math.floor(gold)} 💰</p>
      <p>초당 골드: {miners} GPS</p>
      <button onClick={() => setGold(gold + 1)}>클릭해서 채굴 ⛏️</button>
      <hr />
      <button onClick={buyMiner} disabled={gold < minerCost}>
        광부 고용 ({minerCost} 골드)
      </button>
      <p>보유 광부: {miners}명</p>
    </div>
  );
};

export default IdleGame;