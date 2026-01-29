import React, { useState, useEffect, useRef } from 'react';

const BouncingCanvasGame = () => {
  const [gold, setGold] = useState(1000000);
  const [speedLevel, setSpeedLevel] = useState(1);
  const canvasRef = useRef(null);
  
  // 🔥 핵심: 공 데이터는 리액트 State가 아닌 Ref로 관리 (성능 최적화)
  const ballsRef = useRef([{ x: 150, y: 50, dx: 2, dy: 2, color: 'red' }]);
  const requestRef = useRef();

  const stageWidth = 350;
  const stageHeight = 400;
  const ballSize = 8; // 캔버스는 작아도 잘 보입니다.

  const currentSpeed = 1 + speedLevel * 0.3;

// 각 벽의 레벨 상태 (기본적으로 바닥은 1레벨로 시작)
const [wallLevels, setWallLevels] = useState({
  top: 1,
  bottom: 1,
  left: 1,
  right: 1
});

// --- [추가] 벽 업그레이드 비용 계산 함수
const getWallUpgradeCost = (level) => Math.floor(100 * Math.pow(2, level));

  // 게임 루프 및 그리기 로직
  const updateAndDraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // 1. 화면 지우기 (도화지 초기화)
    ctx.clearRect(0, 0, stageWidth, stageHeight);

    // --- 벽 그리기 함수 호출
    drawWalls(ctx);

    // 2. 공 데이터 업데이트 및 그리기
    ballsRef.current.forEach((ball) => {
      // 물리 연산
      ball.x += ball.dx * currentSpeed;
      ball.y += ball.dy * currentSpeed;

    // [수정] 충돌 로직: 이제 모든 벽에서 돈을 벌 수 있습니다.
    // 왼쪽 벽
    if (ball.x <= 0) {
      ball.dx *= -1;
      if (wallLevels.left > 0) setGold(prev => prev + wallLevels.left);
    }
    // 오른쪽 벽
    if (ball.x >= stageWidth - ballSize) {
      ball.dx *= -1;
      if (wallLevels.right > 0) setGold(prev => prev + wallLevels.right);
    }
    // 천장
    if (ball.y <= 0 + ballSize + (wallLevels.top == 0 ? 0 : 5)) {
      ball.dy *= -1;
      setGold(prev => prev + wallLevels.top);
      wallFlashes.current.top = 1.5; // 바닥 벽 충돌 시 번쩍임 효과 트리거
    }
    // 바닥
    if (ball.y >= stageHeight - ballSize - (wallLevels.bottom == 0 ? 0 : 5)) {
      ball.dy *= -1;
      setGold(prev => prev + wallLevels.bottom);
      wallFlashes.current.bottom = 1.5; // 바닥 벽 충돌 시 번쩍임 효과 트리거
    }
      // 캔버스에 공 그리기
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ballSize, 0, Math.PI * 2);
      ctx.fillStyle = ball.color;
      ctx.fill();
      ctx.closePath();
    });

    requestRef.current = requestAnimationFrame(updateAndDraw);
  };

  // speedLevel 수정및 최초 Animation등장시
  useEffect(function requestAnmation() {
    requestRef.current = requestAnimationFrame(updateAndDraw);
    return () => cancelAnimationFrame(requestRef.current);
  }, [speedLevel]);

  // 공 구매 함수
  const buyBall = () => {
    const ballCost = Math.floor(50 * Math.pow(1.6, ballsRef.current.length - 1));
    if (gold >= ballCost) {
      setGold(gold - ballCost);
      const newColor = `hsl(${Math.random() * 360}, 70%, 60%)`;
      // Ref 배열에 직접 추가 (리렌더링 유발 X)
      ballsRef.current.push({
        x: 150, y: 50, 
        dx: (Math.random() - 0.5) * 4, 
        dy: 2, 
        color: newColor 
      });
    }
  };
// --- [추가] 각 벽의 '충돌 번쩍임' 애니메이션을 위한 상태 Ref
// 단순히 레벨만 있는 게 아니라, 충돌 시 순간적으로 밝아지게 만들기 위함입니다.
const wallFlashes = useRef({ top: 0, bottom: 0, left: 0, right: 0 });

const drawWalls = (ctx) => {
  const wallThickness = 6;

  const renderNeonWall = (x, y, w, h, level, color, flashIntensity, direction) => {
    if (level <= 0) return;

    ctx.save();
    
    // 🔥 [비법 1] 블렌딩 모드를 'lighter'로 설정하여 빛 산란 효과 극대화
    ctx.globalCompositeOperation = 'lighter';

    // 🔥 [비법 2] 여러 겹의 그림자로 풍부한 Glow 표현
    // 가장 넓게 퍼지는 은은한 빛
    ctx.shadowBlur = 30 + flashIntensity * 20; 
    ctx.shadowColor = color;
    
    // 안쪽에서 강하게 뿜어져 나오는 빛
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // 🔥 [비법 3] 그라데이션을 통한 '빛 퍼짐' 연출
    let grad;
    if (direction === 'bottom') grad = ctx.createLinearGradient(x, y + h, x, y - 50);
    else if (direction === 'top') grad = ctx.createLinearGradient(x, y, x, y + 50);
    else if (direction === 'left') grad = ctx.createLinearGradient(x, y, x + 50, y);
    else if (direction === 'right') grad = ctx.createLinearGradient(x + w, y, x + w - 50, y);

    if (grad) {
      grad.addColorStop(0, color); // 벽 쪽은 진한 색
      grad.addColorStop(1, 'transparent'); // 멀어질수록 투명하게 사라짐
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.4 + (flashIntensity * 0.6); // 충돌 시 더 투명도가 올라감
      ctx.fillRect(x, y, w, h === wallThickness ? (direction === 'bottom' ? -50 : 50) : w, w === wallThickness ? (direction === 'right' ? -50 : 50) : h);
    }

    ctx.restore();
  };

  // 각 방향별로 그리기
  renderNeonWall(0, stageHeight - wallThickness, stageWidth, wallThickness, wallLevels.bottom, '#00ff88', wallFlashes.current.bottom, 'bottom');
  renderNeonWall(0, 0, stageWidth, wallThickness, wallLevels.top, '#00d2ff', wallFlashes.current.top, 'top');
  renderNeonWall(0, 0, wallThickness, stageHeight, wallLevels.left, '#ff0055', wallFlashes.current.left, 'left');
  renderNeonWall(stageWidth - wallThickness, 0, wallThickness, stageHeight, wallLevels.right, '#ffcc00', wallFlashes.current.right, 'right');

  // 🔥 [중요] 매 프레임마다 플래시 강도를 서서히 줄여서 '번쩍' 효과 완성
  Object.keys(wallFlashes.current).forEach(dir => {
    if (wallFlashes.current[dir] > 0) wallFlashes.current[dir] *= 0.9; // 0.9씩 곱해서 서서히 어두워짐
  });
};

  return (
    <div style={containerStyle2}>
      <h2>🎨 Canvas Bouncing Game</h2>
      <h3 style={{ color: '#ffd700' }}>{gold.toLocaleString()} GOLD</h3>
      
      {/* 리액트는 캔버스 태그만 관리합니다 */}
      <canvas 
        ref={canvasRef} 
        width={stageWidth} 
        height={stageHeight} 
        style={canvasStyle2}
      />

      <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
        <button onClick={buyBall} style={buttonStyle2}>
          공 추가 (현재: {ballsRef.current.length}개)
        </button>
        <button onClick={() => setSpeedLevel(s => s + 1)} style={buttonStyle2}>
          속도 업 (Lv.{speedLevel})
        </button>
      </div>
    </div>
  );
};

// 스타일 설정
const canvasStyle2 = { 
  display: 'flex'
  , flexDirection: 'column'
  , alignItems: 'center'
  , justifyContent: 'center'
  , height: '400px'
  , width: '350px'
  , backgroundColor: '#1e1e1e'
  , color: 'white' 
};
const buttonStyle2 = {
  padding: '10px 20px'
  , fontSize: '16px'
  , fontWeight: 'bold'
  , cursor: 'pointer'
  , borderRadius: '8px'
  , border: 'none'
  , backgroundColor: '#4cd137'
  , color: 'white'
  , transition: '0.2s'
};
const containerStyle2 = {
  display: 'flex'
  , flexDirection: 'column'
  , alignItems: 'center'
  , justifyContent: 'center'
  , width: '100vw'
  , height: '100vh'
  , backgroundColor: '#282c34' // 다크 모드 배경
  , color: 'white'
  , fontFamily: 'Arial, sans-serif'
};
export default BouncingCanvasGame;