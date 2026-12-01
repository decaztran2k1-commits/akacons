import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'AKACONS – Sơn hiệu ứng thủ công';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '68px 78px', color: '#f7fafc', background: 'linear-gradient(120deg, #07172e 0%, #102f4b 50%, #0b8587 135%)', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', fontSize: 30, letterSpacing: 6, fontWeight: 700 }}>AKACONS</div>
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 900 }}><div style={{ fontSize: 66, lineHeight: 1.08, fontWeight: 600 }}>Sơn hiệu ứng<br />thủ công</div><div style={{ marginTop: 25, color: '#9fe4df', fontSize: 26 }}>Kiến tạo giá trị trên từng bề mặt</div></div>
      <div style={{ display: 'flex', fontSize: 20, letterSpacing: 2, color: '#b8c9d7' }}>AKACONS.VN</div>
    </div>,
    size,
  );
}
