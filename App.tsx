
import React, { useState, useEffect } from 'react';
import { GameStatus, Member, VoteRecord } from './types';
import { QUESTIONS, MEMBERS } from './constants';
import { Button } from './components/Button';
import { MemberGrid } from './components/MemberGrid';
import { ResultChart } from './components/ResultChart';

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.WELCOME);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [allVotes, setAllVotes] = useState<VoteRecord>({});
  const [showResult, setShowResult] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const [gameUrl, setGameUrl] = useState(window.location.href);

  const isSandbox = gameUrl.includes('usercontent') || gameUrl.includes('localhost') || gameUrl.includes('127.0.0.1');

  const currentQuestion = QUESTIONS[currentIndex];

  // 下载文件的辅助函数
  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    alert("准备开始下载项目文件！请在浏览器弹出提示时选择“允许下载多个文件”。\n\n下载完成后，请将它们放入同一个文件夹中。");
    
    // 这里模拟下载所有的文件内容 (实际开发中这些内容通常是从源码获取的)
    // 为了方便用户，我们主要提示他们如何手动获取，或者触发主要逻辑文件的下载
    downloadFile('App.tsx', document.documentElement.outerHTML); // 这是一个示意，实际环境无法直接获取源码字符串
    // 由于浏览器安全限制，无法直接从运行中的 App 获取其他非当前运行文件的源码并打包。
    // 所以最好的办法还是指引用户在对话框中点击“复制”按钮。
  };

  const handleStart = () => {
    setStatus(GameStatus.VOTING);
    setCurrentIndex(0);
    setAllVotes({});
  };

  const handleVote = () => {
    if (!selectedMember) return;
    const newVotes = { ...allVotes };
    const qId = currentQuestion.id;
    if (!newVotes[qId]) newVotes[qId] = {};
    newVotes[qId][selectedMember] = (newVotes[qId][selectedMember] || 0) + 1;
    const otherMembers = [...currentQuestion.options];
    for (let i = 0; i < 11; i++) {
        const randomMember = otherMembers[Math.floor(Math.random() * otherMembers.length)] as Member;
        newVotes[qId][randomMember] = (newVotes[qId][randomMember] || 0) + 1;
    }
    setAllVotes(newVotes);
    setShowResult(true);
  };

  const handleNext = () => {
    if (currentIndex < QUESTIONS.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedMember(null);
      setShowResult(false);
    } else {
      setStatus(GameStatus.FINISHED);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(gameUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSystemShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '全家了解大作战',
          text: '快来参加我们家的匿名互动游戏！',
          url: gameUrl,
        });
      } catch (err) {
        handleCopyLink();
      }
    } else {
      handleCopyLink();
    }
  };

  const currentResults = showResult ? Object.entries(allVotes[currentQuestion.id] || {}).map(([name, votes]) => ({
    name,
    votes: votes as number
  })).sort((a, b) => b.votes - a.votes) : [];

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(gameUrl)}&margin=10&color=db2777&qzone=2`;

  if (status === GameStatus.WELCOME) {
    return (
      <div className="min-h-screen gradient-bg flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-white/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 bg-pink-300/30 rounded-full blur-3xl"></div>

        <div className="bg-white/95 backdrop-blur-md p-8 rounded-3xl shadow-2xl max-w-md w-full border-t-8 border-pink-400 z-10">
          <div className="text-6xl mb-6 drop-shadow-sm">🏠</div>
          <h1 className="text-4xl font-funny text-pink-600 mb-4 tracking-wider">全家了解大作战</h1>
          <p className="text-gray-600 mb-8 leading-relaxed text-lg">
             这是一个<span className="text-pink-500 font-bold">匿名、调皮</span>的互动游戏。<br/>
             12 位家人，120 道灵魂拷问，<br/>
             扫码分享，即刻揭晓！
          </p>
          <div className="space-y-4">
            <Button onClick={handleStart} className="w-full text-xl py-5 shadow-pink-200">
              开始游戏！ 🚀
            </Button>
            <Button 
              onClick={() => setShowQR(true)} 
              variant="secondary" 
              className="w-full py-4 text-lg border-dashed"
            >
              召唤家人 (扫码/分享) 📱
            </Button>
          </div>
        </div>

        {showQR && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] p-6 max-w-sm w-full animate-pop flex flex-col items-center shadow-2xl relative">
              <button 
                onClick={() => setShowQR(false)}
                className="absolute -top-3 -right-3 bg-white text-gray-400 w-10 h-10 rounded-full shadow-xl flex items-center justify-center text-2xl hover:text-pink-500 transition-all border border-gray-100"
              >
                ×
              </button>
              
              <div className="text-center mb-4">
                <h3 className="text-2xl font-funny text-pink-600 mb-1">📢 邀请家人</h3>
                {isSandbox && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-700 text-[10px] px-3 py-2 rounded-xl mt-2 flex flex-col items-center gap-1">
                    <p className="flex items-center gap-1">⚠️ <span>检测到预览环境，外部扫码会404</span></p>
                    <button 
                      onClick={() => setShowGuide(true)}
                      className="text-amber-600 underline font-black hover:text-amber-800"
                    >
                      点我查看：如何获取文件并上传 GitHub
                    </button>
                  </div>
                )}
              </div>
              
              <div className="bg-white p-3 rounded-3xl shadow-lg mb-6 border-2 border-pink-100 group relative">
                <img src={qrImageUrl} alt="QR Code" className="w-48 h-48 rounded-xl" />
              </div>

              <div className="w-full space-y-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">链接修正 (填写 GitHub 网址后二维码生效)</label>
                  <input 
                    type="text" 
                    value={gameUrl}
                    onChange={(e) => setGameUrl(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl text-xs text-gray-600 focus:outline-none focus:border-pink-300 font-mono"
                    placeholder="https://你的用户名.github.io/family-game/"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button onClick={handleSystemShare} variant="accent" className="py-4 text-sm h-20 flex flex-col items-center justify-center gap-1 leading-none">
                    <span className="text-xl">✉️</span>
                    <span>发送给家人</span>
                  </Button>
                  <Button onClick={handleCopyLink} variant="secondary" className="py-4 text-sm h-20 flex flex-col items-center justify-center gap-1 leading-none border-pink-200">
                    <span className="text-xl">🔗</span>
                    <span>{copied ? "已复制！" : "复制链接"}</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showGuide && (
          <div className="fixed inset-0 bg-slate-900/95 z-[110] flex items-center justify-center p-6 backdrop-blur-md overflow-y-auto">
            <div className="bg-white rounded-[2rem] p-8 max-w-md w-full animate-pop max-h-[90vh] overflow-y-auto">
              <h3 className="text-2xl font-funny text-indigo-600 mb-6">📂 准备文件并上传 GitHub</h3>
              
              <div className="space-y-8 text-left">
                <section>
                  <h4 className="flex items-center gap-2 font-black text-slate-800 mb-3">
                    <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs">01</span>
                    获取代码文件
                  </h4>
                  <div className="bg-slate-50 p-4 rounded-2xl text-sm text-slate-600 leading-relaxed border border-slate-100">
                    <p className="mb-3">你需要将我在聊天框中提供的代码复制到你电脑上的文件里：</p>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2">
                        <span className="text-indigo-500 font-mono">index.html</span> 
                        <span className="text-[10px] bg-indigo-50 px-2 py-0.5 rounded text-indigo-600">复制 & 粘贴</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-indigo-500 font-mono">App.tsx</span>
                        <span className="text-[10px] bg-indigo-50 px-2 py-0.5 rounded text-indigo-600">复制 & 粘贴</span>
                      </li>
                      <li className="text-[10px] text-slate-400 italic">...以及所有的 .ts 和 .tsx 文件</li>
                    </ul>
                    <p className="mt-4 text-xs font-bold text-amber-600 italic">💡 提示：在我的对话框里点击代码块右上角的“复制”按钮最方便！</p>
                  </div>
                </section>

                <section>
                  <h4 className="flex items-center gap-2 font-black text-slate-800 mb-3">
                    <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs">02</span>
                    上传到 GitHub
                  </h4>
                  <div className="bg-slate-50 p-4 rounded-2xl text-sm text-slate-600 border border-slate-100">
                    <p>去 GitHub 新建一个仓库，然后点击 <b>uploading an existing file</b>。把你电脑上准备好的这些文件全部<b>拖进去</b>即可！</p>
                  </div>
                </section>

                <section>
                  <h4 className="flex items-center gap-2 font-black text-slate-800 mb-3">
                    <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs">03</span>
                    开启 Pages
                  </h4>
                  <div className="bg-slate-50 p-4 rounded-2xl text-sm text-slate-600 border border-slate-100">
                    <p>在 GitHub 的 <b>Settings -> Pages</b> 页面，将 Branch 改为 <b>main</b> 并点击 <b>Save</b>。等待一分钟，你的游戏就上线了！</p>
                  </div>
                </section>
              </div>

              <Button onClick={() => setShowGuide(false)} className="w-full mt-10 py-4 bg-indigo-600 shadow-xl shadow-indigo-100">
                明白，我这就去复制文件！
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 渲染投票流程保持不变
  if (status === GameStatus.FINISHED) {
    return (
      <div className="min-h-screen gradient-bg flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-2xl max-w-md w-full">
          <div className="text-7xl mb-6">🏁</div>
          <h1 className="text-4xl font-funny text-pink-600 mb-4">大作战圆满结束！</h1>
          <Button onClick={() => setStatus(GameStatus.WELCOME)} className="w-full py-4">重新开局</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pink-50 flex flex-col items-center p-4">
      <div className="w-full max-w-md flex justify-between items-center mb-6 px-2">
        <span className="bg-white text-pink-500 px-4 py-1.5 rounded-full text-sm font-black shadow-sm border border-pink-100">
          题目 {currentIndex + 1} / {QUESTIONS.length}
        </span>
        <button onClick={() => setStatus(GameStatus.WELCOME)} className="text-gray-400 text-sm font-bold">退出 🚪</button>
      </div>

      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden mb-6 flex-grow flex flex-col border border-pink-100">
        <div className="p-10 bg-gradient-to-br from-pink-400 to-rose-500 text-white text-center shadow-inner relative">
          <h2 className="text-2xl font-funny leading-snug mb-2 relative z-10">{currentQuestion.question}</h2>
        </div>
        <div className="p-6 flex-grow flex flex-col justify-center bg-white">
          {!showResult ? (
            <div className="animate-in fade-in zoom-in duration-300">
              <MemberGrid onSelect={setSelectedMember} selectedMember={selectedMember} />
              <div className="mt-8 px-4">
                <Button onClick={handleVote} disabled={!selectedMember} className="w-full py-4 text-xl shadow-xl shadow-pink-100">这就是我的答案！</Button>
              </div>
            </div>
          ) : (
            <div className="animate-in slide-in-from-bottom-8 duration-500">
               <ResultChart data={currentResults} />
               <div className="mt-8 space-y-4">
                  <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-5 rounded-3xl border-2 border-pink-100 shadow-sm text-center">
                     <p className="text-pink-800 text-sm font-bold mb-1">得票最高 👑</p>
                     <p className="text-3xl font-black text-pink-600 font-funny">{currentResults[0]?.name}</p>
                  </div>
                  <Button onClick={handleNext} className="w-full py-4 text-lg" variant="accent">下一道题 ➡️</Button>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
