
import React, { useEffect } from 'react';

interface AdUnitProps {
  slot: string;
  format?: 'auto' | 'fluid' | 'rectangle';
  className?: string;
  style?: React.CSSProperties;
}

/**
 * คอมโพเนนต์สำหรับแสดงโฆษณา Google AdSense
 * ออกแบบมาให้รองรับ Responsive และไม่ขยับหน้าจอ (CLS)
 */
export const AdUnit: React.FC<AdUnitProps> = ({ 
  slot, 
  format = 'auto', 
  className = "",
  style = { display: 'block', minHeight: '100px' }
}) => {
  useEffect(() => {
    try {
      // เรียกใช้งาน adsbygoogle เมื่อคอมโพเนนต์เรนเดอร์
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.warn("AdSense could not load:", e);
    }
  }, []);

  return (
    <div className={`ad-wrapper my-6 text-center no-print ${className}`}>
      <div className="text-[10px] text-gray-400 mb-1 uppercase tracking-widest opacity-50">Advertisement</div>
      <ins className="adsbygoogle"
           style={style}
           data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" // เปลี่ยนเป็น ID ของน้อง
           data-ad-slot={slot}
           data-ad-format={format}
           data-full-width-responsive="true"></ins>
    </div>
  );
};
