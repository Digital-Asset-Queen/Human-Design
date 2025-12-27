
import React, { useState, useEffect, useRef } from 'react';
import { Agent, UserFormData, HDReport, AppStatus, ChatMessage } from './types';
import { AGENTS } from './constants';
import { GlassCard } from './components/GlassCard';
import { AdUnit } from './components/AdUnit';
import { generateInitialReport, getDeepDive, getSummary, createAgentChat } from './services/geminiService';
import { Chat } from '@google/genai';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    dob: '',
    tob: '12:00',
    province: '',
    country: 'ประเทศไทย',
    interests: ''
  });
  const [report, setReport] = useState<HDReport | null>(null);
  const [dynamicAiText, setDynamicAiText] = useState<{ title: string; body: string } | null>(null);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatSessionRef = useRef<Chat | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAgent(AGENTS[Math.floor(Math.random() * AGENTS.length)]);
      setStatus(AppStatus.READY);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agent) return;
    setStatus(AppStatus.PROCESSING);
    
    try {
      const hdData = await generateInitialReport(agent, formData);
      setReport(hdData);
      chatSessionRef.current = createAgentChat(agent, hdData, formData.interests);
      setStatus(AppStatus.REPORT_READY);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error(error);
      alert("ขออภัยจ๊ะ ระบบขัดข้องในการคำนวณชาร์ต ลองใหม่อีกครั้งนะ");
      setStatus(AppStatus.READY);
    }
  };

  const handleDeepDive = async () => {
    if (!agent || !report) return;
    setLoadingAction('deep-dive');
    try {
      const text = await getDeepDive(agent, report, formData.interests);
      setDynamicAiText({ title: "✨ บทวิเคราะห์จุดแข็งเชิงลึกโดย AI", body: text });
    } catch (err) {
      alert("ลองใหม่อีกครั้งนะจ๊ะ");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSummary = async () => {
    if (!agent || !report) return;
    setLoadingAction('summary');
    try {
      const text = await getSummary(agent, report, formData.interests);
      setDynamicAiText({ title: "✨ สรุปคำแนะนำฉบับพกพา", body: text });
    } catch (err) {
      alert("ลองใหม่อีกครั้งนะจ๊ะ");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim() || !chatSessionRef.current || !agent) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);

    try {
      const response = await chatSessionRef.current.sendMessage({ message: userMsg });
      setChatHistory(prev => [...prev, { role: 'agent', text: response.text || '...' }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'agent', text: 'ขออภัยจ๊ะ เหมือนสัญญาณจะขาดหายไปนิดหน่อย ลองถามใหม่อีกครั้งนะ' }]);
    }
  };

  if (!agent) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl font-medium animate-pulse">กำลังโหลดข้อมูลผู้เชี่ยวชาญ...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      {/* Header / Agent Greeting */}
      <GlassCard className="p-8 text-center mb-6 no-print">
        <div className="flex flex-col items-center gap-4">
          <div className="relative group">
            <img 
              src={agent.avatar} 
              alt={agent.name} 
              className="w-32 h-32 rounded-full border-4 border-white shadow-lg transform transition-transform group-hover:scale-105"
            />
          </div>
          <h1 className="text-2xl font-semibold text-gray-800 tracking-tight">{agent.greeting}</h1>
          <p className="text-gray-600 text-lg">
            {status === AppStatus.REPORT_READY ? 'เรามีรายงาน Human Design ของคุณแล้วนะ' : 'เราเป็นผู้ช่วยที่จะแนะนำคุณเกี่ยวกับ Human Design ของคุณนะ'}
          </p>
        </div>
      </GlassCard>

      {status === AppStatus.READY && (
        <>
          {/* Ad Unit 1: Top of Landing */}
          <AdUnit slot="1234567890" />

          <GlassCard className="p-8 sm:p-10 shadow-xl no-print animate-in fade-in duration-700">
            <h2 className="text-2xl font-bold mb-4 text-indigo-900 border-b pb-4">วิเคราะห์ Human Design เชิงลึกระดับสากล</h2>
            <p className="text-base text-gray-600 mb-8 leading-relaxed">กรุณาให้ข้อมูลที่แม่นยำเพื่อการวิเคราะห์ตำแหน่งดวงดาวที่ถูกต้องจ๊ะ:</p>
            
            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">วัน/เดือน/ปีเกิด (ค.ศ.)</label>
                  <input 
                    type="date" 
                    required 
                    value={formData.dob}
                    onChange={e => setFormData({...formData, dob: e.target.value})}
                    className="mt-1 block w-full rounded-xl border-gray-300 shadow-sm p-3 border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">เวลาเกิด (24 ชม.)</label>
                  <input 
                    type="time" 
                    required 
                    value={formData.tob}
                    onChange={e => setFormData({...formData, tob: e.target.value})}
                    className="mt-1 block w-full rounded-xl border-gray-300 shadow-sm p-3 border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">จังหวัดที่เกิด</label>
                  <input 
                    type="text" 
                    placeholder="ระบุจังหวัด" 
                    required 
                    value={formData.province}
                    onChange={e => setFormData({...formData, province: e.target.value})}
                    className="mt-1 block w-full rounded-xl border-gray-300 shadow-sm p-3 border"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">ประเทศที่เกิด</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.country}
                    onChange={e => setFormData({...formData, country: e.target.value})}
                    className="mt-1 block w-full rounded-xl border-gray-300 shadow-sm p-3 border"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">ความสนใจหรือกิจกรรมยามว่าง</label>
                <textarea 
                  rows={3} 
                  placeholder="ระบุเพื่อนำมาวิเคราะห์ความสอดคล้องกับศักยภาพในชาร์ต..." 
                  value={formData.interests}
                  onChange={e => setFormData({...formData, interests: e.target.value})}
                  className="mt-1 block w-full rounded-xl border-gray-300 shadow-sm p-3 border"
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="w-full bg-indigo-600 text-white font-bold py-4 px-6 rounded-xl hover:bg-indigo-700 transform hover:scale-[1.01] transition-all shadow-lg text-lg"
              >
                รับรายงานการวิเคราะห์ทันที
              </button>
            </form>
          </GlassCard>

          {/* Ad Unit 2: Bottom of Form */}
          <AdUnit slot="0987654321" />
        </>
      )}

      {status === AppStatus.PROCESSING && (
        <GlassCard className="p-16 text-center animate-pulse">
          <div className="flex flex-col items-center">
            <div className="h-20 w-20 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
              <svg className="w-10 h-10 text-indigo-600 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
              </svg>
            </div>
            <p className="text-xl font-medium text-gray-700">กำลังประมวลผลฐานข้อมูลดวงดาวและโครงสร้างพลังงานชีวภาพ...</p>
            <p className="text-gray-500 mt-2">กรุณารอสักครู่นะจ๊ะ ข้อมูลที่แม่นยำต้องใช้เวลาคำนวณนิดนึง</p>
          </div>
        </GlassCard>
      )}

      {status === AppStatus.REPORT_READY && report && (
        <div className="space-y-6 pb-20 animate-in slide-in-from-bottom duration-1000">
          <GlassCard className="p-8 sm:p-10 shadow-2xl">
            <div className="flex justify-between items-start border-b pb-6 mb-8">
              <div>
                <h2 className="text-3xl font-bold text-indigo-900 mb-2">รายงานผลการวิเคราะห์ Human Design</h2>
                <p className="text-indigo-600 font-medium">
                  ผู้วิเคราะห์: {agent.name} | ข้อมูลพื้นฐาน: {formData.dob} ({formData.province})
                </p>
              </div>
              <div className="text-right hidden md:block">
                <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-1 rounded-full uppercase">AI Analysis</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-8 no-print">
              <button 
                onClick={handleDeepDive}
                disabled={loadingAction !== null}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition flex items-center gap-2 disabled:opacity-50"
              >
                {loadingAction === 'deep-dive' ? 'กำลังวิเคราะห์...' : '✨ เจาะลึกจุดแข็งด้วย AI'}
              </button>
              <button 
                onClick={handleSummary}
                disabled={loadingAction !== null}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition flex items-center gap-2 disabled:opacity-50"
              >
                {loadingAction === 'summary' ? 'กำลังสรุป...' : '✨ สรุปคำแนะนำฉบับพกพา'}
              </button>
            </div>

            <div className="space-y-10 text-gray-800 leading-relaxed">
              <section className="border-l-4 border-indigo-600 pl-6">
                <h3 className="text-xl font-bold text-indigo-800 mb-2">1. ประเภทพลังงาน (Energy Type): {report.energyType}</h3>
                <p className="whitespace-pre-line text-gray-700">{report.energyDescription}</p>
              </section>

              {/* Ad Unit 3: Mid-Report (Good for long content) */}
              <AdUnit slot="1122334455" />

              <section className="border-l-4 border-indigo-600 pl-6">
                <h3 className="text-xl font-bold text-indigo-800 mb-2">2. กลยุทธ์การดำเนินชีวิต (Strategy): {report.strategy}</h3>
                <p className="whitespace-pre-line text-gray-700">{report.strategyDescription}</p>
              </section>

              <section className="border-l-4 border-indigo-600 pl-6">
                <h3 className="text-xl font-bold text-indigo-800 mb-2">3. จุดมุ่งหมายในชีวิต (Life Purpose): {report.lifePurpose}</h3>
                <p className="whitespace-pre-line text-gray-700">{report.purposeDescription}</p>
                <div className="mt-4 p-4 bg-indigo-50 rounded-lg text-indigo-900 italic font-medium">
                   {report.masteryAdvice}
                </div>
              </section>
            </div>

            {dynamicAiText && (
              <div className="mt-10 p-6 bg-indigo-50/50 rounded-xl border-2 border-dashed border-indigo-200 animate-in fade-in duration-500">
                <h4 className="text-lg font-bold text-indigo-900 mb-3 flex items-center gap-2">
                  {dynamicAiText.title}
                </h4>
                <div className="text-gray-700 whitespace-pre-line prose max-w-none">
                  {dynamicAiText.body}
                </div>
              </div>
            )}

            {/* Ad Unit 4: Pre-Chat Section */}
            <AdUnit slot="9988776655" />

            {/* Chat with Agent */}
            <div className="mt-12 pt-8 border-t no-print">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                💬 ปรึกษา{agent.name}เพิ่มเติม
              </h3>
              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
                <div className="h-48 overflow-y-auto mb-4 space-y-4 p-2 custom-scrollbar">
                  {chatHistory.length === 0 && (
                    <div className="text-sm text-gray-500 italic">ถามคำถามที่คุณสงสัยเกี่ยวกับผลลัพธ์นี้ได้เลยนะจ๊ะ...</div>
                  )}
                  {chatHistory.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                        msg.role === 'user' 
                          ? 'bg-indigo-600 text-white shadow-md' 
                          : 'bg-white text-gray-800 border border-gray-200 shadow-sm'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="พิมพ์คำถามที่นี่..." 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && handleSendChat()}
                    className="flex-1 rounded-xl border-gray-300 p-3 focus:ring-indigo-500 focus:border-indigo-500 border"
                  />
                  <button 
                    onClick={handleSendChat}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition"
                  >
                    ส่ง
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-16 p-8 bg-indigo-600 rounded-2xl text-white font-medium italic text-center shadow-lg">
               พี่หวังว่าข้อมูลนี้จะเป็นประโยชน์ต่อน้องนะ และขอให้เส้นทางในการดำเนินชีวิตของน้องต่อจากนี้เต็มไปด้วยความสุข สงบ และสำเร็จในเส้นทางชีวิตของน้องนะ
            </div>

            <div className="mt-8 text-center no-print flex flex-col items-center gap-2">
              <button 
                onClick={() => window.print()} 
                className="text-sm text-gray-400 hover:text-indigo-600 underline"
              >
                พิมพ์หน้านี้เพื่อเก็บไว้เป็นที่ระลึก
              </button>
            </div>
          </GlassCard>

          {/* Footer for AdSense and Legal */}
          <footer className="mt-12 mb-8 text-center text-xs text-gray-500 space-y-2 no-print">
            <div className="flex justify-center gap-4">
              <a href="#" className="hover:underline">นโยบายความเป็นส่วนตัว</a>
              <a href="#" className="hover:underline">เงื่อนไขการใช้งาน</a>
            </div>
            <p>© 2024 Human Design AI Analysis. All rights reserved.</p>
          </footer>
        </div>
      )}
    </div>
  );
};

export default App;
