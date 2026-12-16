import React from 'react';
import PhoneView from './PhoneView.jsx';

function ReviewPoint({ b, min, max, busy }) {
  return <>
<h1 className={'ask'}>{b.head}</h1>
<textarea id={`${b.id}-viec`} aria-label={b.head} className={'big'} rows={'4'} readOnly={busy} value={b.text} onChange={b.setText} placeholder={b.ph}></textarea>
<h2 className={'sec'}>{'Minh chứng'}</h2>
<div className={'ev'}><label className={'p shot'} aria-busy={b.reading}><input id={`${b.id}-anh`} type={'file'} accept={'image/*'} aria-label={b.photo ? 'Đổi ảnh minh chứng' : 'Ảnh minh chứng'} disabled={busy} onChange={b.setPhoto} style={{ position: 'absolute', width: '1px', height: '1px', opacity: '0' }} />{b.photo && <><img src={b.photo} alt={'Ảnh minh chứng đã chọn'} decoding="async" /><span className={'redo'}>{'Đổi ảnh'}</span></>}{!b.photo && !b.reading && <><svg aria-hidden={'true'} width={'30'} height={'30'} viewBox={'0 0 24 24'} fill={'none'} stroke={'currentColor'} strokeWidth={'1.8'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 10.200a3.200 3.200 0 1 0 0 6.400 3.200 3.200 0 0 0 0-6.400z'} /></svg><span>{'Thêm ảnh'}</span></>}</label>
<div><label htmlFor={`${b.id}-ngay`} className={'lab'}>{'Ngày xảy ra'}</label><input id={`${b.id}-ngay`} type={'date'} min={min} max={max} className={'inp'} disabled={busy} value={b.day} onChange={b.setDay} /></div></div>
{b.needWit && <><h2 className={'sec'}>{'Người xác nhận'}</h2><div className={'kinds'}>{(b.people || []).map((k, i_) => <React.Fragment key={i_}><button onClick={k.pick} aria-pressed={k.on} className={'p kind'}>{k.label}</button></React.Fragment>)}</div>
{b.other && <><div className={'up'} style={{ marginTop: '14px' }}><label htmlFor={`${b.id}-ai`} className={'lab'}>{'Tìm người trong Phòng'}</label><input id={`${b.id}-ai`} className={'inp'} value={b.find} onChange={b.setFind} placeholder={'Nhập tên'} /><div className={'kinds'} style={{ marginTop: '10px' }}>{(b.found || []).map((k, i_) => <React.Fragment key={i_}><button onClick={k.pick} aria-pressed={k.on} className={'p kind'}>{k.label}</button></React.Fragment>)}</div></div></>}</>}
  </>;
}

export default function MainView({ r }) {
  const busy = !!r.busy;
  return (
<PhoneView r={r} page={r.scrollKey} restore={r.restoreScroll} notice={r.shake}>
{r.v.login && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px', paddingTop: 'max(8px, calc(72px - var(--safe-top)))' }}>
<div style={{ width: '92px', height: '34px', overflow: 'hidden', flex: 'none' }}><img src={'/tosy-logo.jpg'} alt={'TOSY'} style={{ display: 'block', width: '100px', margin: '-4px 0 0 -5px', mixBlendMode: 'multiply' }} /></div>
<h1 style={{ margin: '36px 0 14px', fontFamily: 'var(--fh)', fontSize: 'var(--hero)', lineHeight: '1.1', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{'Phòng Vật tư Quốc tế'}</h1>
<label htmlFor={'em'} style={{ display: 'block', margin: '16px 0 6px', fontSize: '15px', fontWeight: '600' }}>{'Email công ty'}</label>
<input id={'em'} type={'email'} autoComplete="username" autoCapitalize="none" autoCorrect="off" inputMode="email" readOnly={busy} value={r.email} onChange={r.setEmail} placeholder={'ten@tosy.com'} style={{ width: '100%', boxSizing: 'border-box', border: 'var(--inb)', borderRadius: 'var(--inr)', fontSize: '17px', background: 'var(--inbg)', height: '52px', padding: '0 16px' }} />
<label htmlFor={'mk'} style={{ display: 'block', margin: '16px 0 6px', fontSize: '15px', fontWeight: '600' }}>{'Mật khẩu'}</label>
<input id={'mk'} type={'password'} autoComplete="current-password" enterKeyHint="go" onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) r.login(); }} readOnly={busy} value={r.pass} onChange={r.setPass} style={{ width: '100%', boxSizing: 'border-box', border: 'var(--inb)', borderRadius: 'var(--inr)', fontSize: '17px', background: 'var(--inbg)', height: '52px', padding: '0 16px' }} />
<p style={{ margin: '14px 0 0', fontSize: '15px', color: '#4A4F72' }}>{'Quên mật khẩu: liên hệ quản trị viên của Phòng để đặt lại.'}</p>
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}><button className={'p'} onClick={r.login} disabled={busy} aria-busy={r.busy === 'login'} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{r.loginLabel}</button></div>
</section>
</>}
{r.v.style && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', padding: 'max(8px, calc(66px - var(--safe-top))) 24px 10px' }}>
<h1 style={{ margin: '0 0 8px', fontFamily: 'var(--fh)', fontSize: 'var(--hero)', lineHeight: '1.1', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{'Chọn giao diện'}</h1>
<p style={{ margin: '0 0 16px', fontSize: '16px', color: '#4A4F72' }}>{'Chạm để xem trước. Có thể đổi lại trong Cài đặt.'}</p>
<div style={{ display: 'grid', gap: '12px' }}>
{(r.looks || []).map((l, i_) => <React.Fragment key={i_}>
<button className={'p'} onClick={l.pick} aria-pressed={l.on} style={{ display: 'grid', gridTemplateColumns: '92px 1fr', gap: '16px', alignItems: 'center', width: '100%', padding: '12px', border: '0', borderRadius: '24px', textAlign: 'left', background: l.back, color: '#11131F', boxShadow: l.ring }}>
<span aria-hidden={'true'} style={{ height: '112px', borderRadius: '16px', padding: '10px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '5px', background: l.bg }}><span style={{ height: l.h1, borderRadius: l.r, background: l.c1, display: 'grid', placeItems: 'center', color: l.c1t, fontFamily: l.ff, fontSize: '25px', fontWeight: l.fw }}>{'Aa'}</span><span style={{ flex: '1', borderRadius: l.r, background: l.c2 }}></span><span style={{ height: l.h3, borderRadius: l.r, background: l.c3 }}></span></span>
<span><span style={{ display: 'block', fontFamily: l.ff, fontSize: '25px', lineHeight: '1.15', fontWeight: l.fw }}>{l.name}</span><span style={{ display: 'block', marginTop: '4px', fontFamily: 'Inter, system-ui, sans-serif', fontSize: '15px', color: '#4F5368' }}>{l.note}</span></span>
</button>
</React.Fragment>)}
</div>
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}><button className={'p'} onClick={r.keepLook} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{'Dùng giao diện này'}</button></div>
</section>
</>}
{r.v.consent && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px', paddingTop: 'max(8px, calc(66px - var(--safe-top)))' }}>
<h1 style={{ margin: '0 0 12px', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{'Dữ liệu và quyền xem'}</h1>
<p style={{ margin: '0 0 16px', fontSize: '16px', color: '#4A4F72' }}>{'Vui lòng đọc trước khi sử dụng. Có thể xem lại trong Cài đặt.'}</p>
{(r.rules || []).map((r, i_) => <React.Fragment key={i_}>
<div style={{ padding: '13px var(--rp)', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)' }}><strong style={{ display: 'block', fontSize: '17px' }}>{r.a}</strong><span style={{ fontSize: '16px', color: 'var(--mut)' }}>{r.b}</span></div>
</React.Fragment>)}
<p style={{ margin: '14px 0 0', padding: '14px 16px', background: 'var(--soft)', fontSize: '16px' }}>{'Khảo sát, tự đánh giá và nhận xét đồng nghiệp không dùng để xét thưởng, kỷ luật hay xếp loại.'}</p>
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}><button className={'p'} onClick={r.go.install} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{'Tôi đã đọc và đồng ý'}</button></div>
</section>
</>}
{r.v.install && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px', paddingTop: 'max(8px, calc(66px - var(--safe-top)))' }}>
<h1 style={{ margin: '0 0 12px', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{'Thêm vào màn hình chính'}</h1>
<p style={{ margin: '0 0 16px', fontSize: '16px', color: '#4A4F72' }}>{'Trên iPhone, ứng dụng chỉ gửi được thông báo khi đã thêm vào màn hình chính.'}</p>
<ol style={{ margin: '24px 0 0', padding: '0', listStyle: 'none', display: 'grid', gap: '22px' }}>
<li style={{ display: 'flex', gap: '16px', alignItems: 'center' }}><span style={{ flex: 'none', width: '60px', height: '60px', display: 'grid', placeItems: 'center', background: 'var(--soft)', borderRadius: 'var(--r)' }}><svg aria-hidden={'true'} width={'30'} height={'30'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2'}><path d={'M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2'} /></svg></span><span style={{ fontSize: '17px' }}><strong style={{ display: 'block' }}>{'1. Chạm nút Chia sẻ'}</strong>{'Trên thanh công cụ của Safari'}</span></li>
<li style={{ display: 'flex', gap: '16px', alignItems: 'center' }}><span style={{ flex: 'none', width: '60px', height: '60px', display: 'grid', placeItems: 'center', background: 'var(--soft)', borderRadius: 'var(--r)' }}><svg aria-hidden={'true'} width={'30'} height={'30'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2'}><path d={'M4 4h16v16H4zM12 8v8M8 12h8'} /></svg></span><span style={{ fontSize: '17px' }}><strong style={{ display: 'block' }}>{'2. Chọn "Thêm vào MH chính"'}</strong>{'Cuộn xuống nếu chưa thấy'}</span></li>
<li style={{ display: 'flex', gap: '16px', alignItems: 'center' }}><span style={{ flex: 'none', width: '60px', height: '60px', display: 'grid', placeItems: 'center', background: 'var(--ac)', borderRadius: 'var(--r)' }}><svg aria-hidden={'true'} width={'30'} height={'30'} viewBox={'0 0 24 24'} fill={'#FFFFFF'}><path d={'M4 11 12 4l8 7v9h-5v-6H9v6H4z'} /></svg></span><span style={{ fontSize: '17px' }}><strong style={{ display: 'block' }}>{'3. Mở ứng dụng từ biểu tượng mới'}</strong>{'Các lần sau mở từ biểu tượng này'}</span></li>
</ol>
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}><button className={'p'} onClick={r.go.notify} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{'Đã thêm'}</button><button className={'p'} onClick={r.go.notify} style={{ border: '0', background: 'transparent', minHeight: '44px', padding: '0', color: 'var(--ac)', fontSize: '16px', fontWeight: '600', width: '100%', marginTop: '4px' }}>{'Tiếp tục trên trình duyệt'}</button></div>
</section>
</>}
{r.v.notify && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px', paddingTop: 'max(8px, calc(66px - var(--safe-top)))' }}>
<div className={'pop'} style={{ width: '84px', height: '84px', display: 'grid', placeItems: 'center', background: 'var(--hot)', borderRadius: 'var(--r)' }}><svg aria-hidden={'true'} width={'42'} height={'42'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--fg)'} strokeWidth={'2'}><path d={'M6 17V10a6 6 0 0 1 12 0v7l2 2H4zM10 21h4'} /></svg></div>
<h1 style={{ margin: '36px 0 14px', fontFamily: 'var(--fh)', fontSize: 'var(--hero)', lineHeight: '1.1', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty', marginTop: '26px' }}>{'Bật thông báo'}</h1>
<p style={{ margin: '0 0 16px', fontSize: '16px', color: '#4A4F72' }}>{'Tối đa 5 thông báo mỗi tháng.'}</p>
<ul style={{ margin: '0', padding: '0 0 0 20px', display: 'grid', gap: '10px', fontSize: '17px' }}>
<li>{'Khi mở kỳ đánh giá và 2 ngày trước hạn'}</li>
<li>{'Nhắc cam kết của bạn vào giữa kỳ'}</li>
<li>{'Khi có nhận xét mới hoặc đề xuất được phản hồi'}</li>
</ul>
<p style={{ margin: '20px 0 0', fontSize: '15px', color: '#4A4F72' }}>{'Màn hình khóa chỉ hiện tiêu đề thông báo, không hiện nội dung.'}</p>
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}><button className={'p'} onClick={r.allow} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{'Bật thông báo'}</button><button className={'p'} onClick={r.go.home} style={{ border: '0', background: 'transparent', minHeight: '44px', padding: '0', color: 'var(--ac)', fontSize: '16px', fontWeight: '600', width: '100%', marginTop: '4px' }}>{'Để sau'}</button></div>
</section>
</>}
{r.v.home && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
{r.th.A && <>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', padding: 'max(8px, calc(62px - var(--safe-top))) 16px 20px' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px 16px' }}><h1 style={{ margin: '0', fontSize: '32px', fontWeight: '700', letterSpacing: '-0.025em' }}>Chào {r.L.who}</h1></div>
<section className={'grp'} style={{ padding: '20px 18px 16px' }}><p style={{ margin: '0 0 6px', fontSize: '15px', color: '#5F6375' }}>{'Cam kết kỳ trước'}</p><p style={{ margin: '0 0 18px', fontSize: '21px', lineHeight: '1.34', fontWeight: '600', letterSpacing: '-0.018em' }}>{r.lastPromise}</p><div className={'seg'} style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>{(r.kept || []).map((a, i_) => <React.Fragment key={i_}><button className={'p'} onClick={a.pick} aria-pressed={a.on}>{a.label}</button></React.Fragment>)}</div></section>
<h2 style={{ margin: '26px 4px 10px', fontSize: '20px', fontWeight: '700', letterSpacing: '-0.02em' }}>{'Việc cần làm'}</h2>
<section className={'grp'}>{(r.todo || []).map((t, i_) => <React.Fragment key={i_}><button className={'p'} onClick={t.open} style={{ display: 'flex', alignItems: 'center', gap: '14px', width: '100%', border: '0', background: 'none', padding: '0 0 0 16px', textAlign: 'left' }}><span style={{ flex: 'none', width: '34px', height: '34px', borderRadius: '9px', display: 'grid', placeItems: 'center', background: t.col }}><svg aria-hidden={'true'} width={'20'} height={'20'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={t.ic} /></svg></span><span style={{ flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minHeight: '60px', paddingRight: '16px', fontSize: '17px', boxShadow: '0 0.5px 0 #D4D6E0' }}><span>{t.title}</span><span style={{ color: t.sc, fontSize: '16px' }}>{t.short}</span></span></button></React.Fragment>)}</section>
<button onClick={r.go.daily} className={'p grp'} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', minHeight: '56px', border: '0', padding: '0 16px', fontSize: '17px' }}><span>{'Báo cáo hằng ngày'}</span><span style={{ color: '#5F6375', fontSize: '16px' }}>{'Sắp có'}</span></button>
</main>
</>}
{r.th.B && <>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: 'max(8px, calc(60px - var(--safe-top))) 28px 0' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div style={{ width: '92px', height: '34px', overflow: 'hidden', flex: 'none' }}><img src={'/tosy-logo.jpg'} alt={'TOSY'} style={{ display: 'block', width: '100px', margin: '-4px 0 0 -5px', mixBlendMode: 'multiply' }} /></div></div>
<p style={{ margin: '34px 0 12px', fontSize: '17px', color: 'var(--mut)' }}>{'Cam kết kỳ trước'}</p>
<h1 style={{ margin: '0', fontFamily: 'Newsreader, Georgia, serif', fontSize: '35px', lineHeight: '1.17', fontWeight: '500', letterSpacing: '-0.015em', textWrap: 'pretty' }}>{r.lastPromise}</h1>
<div style={{ display: 'flex', gap: '26px', marginTop: '18px' }}>{(r.kept || []).map((a, i_) => <React.Fragment key={i_}><button className={'p'} onClick={a.pick} aria-pressed={a.on} style={{ minHeight: '46px', border: '0', padding: '0', background: 'none', boxShadow: a.mark, fontSize: '18px', fontWeight: '500', color: a.tone }}>{a.label}</button></React.Fragment>)}</div>
<div style={{ marginTop: 'auto', padding: '24px 0 14px' }}>{(r.todo || []).map((t, i_) => <React.Fragment key={i_}><button className={'p'} onClick={t.open} style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', width: '100%', minHeight: '54px', border: '0', background: 'none', padding: '0', textAlign: 'left' }}><span style={{ fontFamily: 'Newsreader, Georgia, serif', fontSize: '26px', fontWeight: '500' }}>{t.title}</span><span style={{ fontSize: '16px', color: t.sc }}>{t.short}</span></button></React.Fragment>)}<button className={'p'} onClick={r.go.daily} style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', width: '100%', minHeight: '54px', border: '0', background: 'none', padding: '0', color: 'var(--mut)' }}><span style={{ fontFamily: 'Newsreader, Georgia, serif', fontSize: '26px', fontWeight: '500' }}>{'Báo cáo hằng ngày'}</span><span style={{ fontSize: '16px' }}>{'sắp có'}</span></button></div>
</main>
</>}
{r.th.C && <>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', padding: 'max(8px, calc(58px - var(--safe-top))) 14px 14px' }}>
<section style={{ borderRadius: '34px', background: '#3340F0', color: '#FFFFFF', padding: '20px 22px 18px' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}><span style={{ fontSize: '17px', fontWeight: '600' }}>{'Cam kết kỳ trước'}</span></div><h1 style={{ margin: '0 0 18px', fontSize: '26px', lineHeight: '1.16', fontWeight: '700', letterSpacing: '-0.015em', textWrap: 'pretty' }}>{r.lastPromise}</h1><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>{(r.kept || []).map((a, i_) => <React.Fragment key={i_}><button className={'p choice'} onClick={a.pick} aria-pressed={a.on} style={{ minHeight: '46px', border: '0', padding: '0 4px', borderRadius: '23px', background: a.cbg, color: '#16123A', fontSize: '16px', fontWeight: '700' }}>{a.label}</button></React.Fragment>)}</div></section>
<div style={{ flex: '1', display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr auto', gap: '10px', minHeight: 'min-content' }}>{(r.todo || []).map((t, i_) => <React.Fragment key={i_}><button className={'p'} onClick={t.open} style={{ gridRow: t.span, gridColumn: t.wide, display: 'flex', flexDirection: t.wide ? 'row' : 'column', alignItems: t.wide ? 'flex-end' : 'stretch', gap: '12px', justifyContent: 'space-between', textAlign: 'left', border: '0', borderRadius: '34px', background: t.tile, padding: '20px' }}><span style={{ fontSize: '23px', lineHeight: '1.1', fontWeight: '800' }}>{t.title}</span><span><span style={{ display: 'block', fontSize: t.bigs, lineHeight: '.95', fontWeight: '800', letterSpacing: '-0.05em' }}>{t.big}</span><span style={{ fontSize: '16px', fontWeight: '600' }}>{t.small}</span></span></button></React.Fragment>)}</div>
</main>
</>}
</section>
</>}
{r.v.me && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', padding: '58px 20px 8px' }}><h1 style={{ margin: '0', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{'Cài đặt'}</h1></header>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px' }}>
<p style={{ margin: '0 0 16px', fontSize: '16px', color: '#4A4F72' }}>{r.L.whoGroup}</p>
<h2 style={{ margin: '26px 0 8px', fontFamily: 'var(--fh)', fontSize: '23px', lineHeight: '1.2', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)' }}>{'Cam kết của bạn'}</h2>
{(r.promises || []).map((r, i_) => <React.Fragment key={i_}>
<div style={{ padding: '12px var(--rp)', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)' }}><p style={{ margin: '0', fontSize: '16px' }}>{r.text}</p><p style={{ margin: '3px 0 0', fontSize: '15px' }}><strong style={{ color: r.tone }}>{r.state}</strong>{' '}<span style={{ color: 'var(--mut)' }}>{r.when}</span></p></div>
</React.Fragment>)}
{!!r.ratings.length && <><h2 style={{ margin: '26px 0 8px', fontFamily: 'var(--fh)', fontSize: '23px', lineHeight: '1.2', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)' }}>{'Đánh giá hiệu suất'}</h2>
{r.ratings.map((x, i_) => <div key={i_} style={{ padding: '12px var(--rp)', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)' }}><p style={{ margin: '0', display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '16px' }}><span style={{ color: 'var(--mut)' }}>{x.m}</span><strong>{x.text}</strong></p>{x.note && <p style={{ margin: '4px 0 0', fontSize: '16px' }}>{x.note}</p>}</div>)}</>}
<h2 style={{ margin: '26px 0 8px', fontFamily: 'var(--fh)', fontSize: '23px', lineHeight: '1.2', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)' }}>{'Thông báo'}</h2>
{(r.toggles || []).map((g, i_) => <React.Fragment key={i_}>
<button className={'p'} onClick={g.flip} role={'switch'} aria-checked={g.on} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%', minHeight: '58px', padding: '10px var(--rp)', border: '0', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', textAlign: 'left', color: 'var(--fg)', fontSize: '17px' }}><span>{g.label}</span><span style={{ flex: 'none', width: '54px', height: '32px', padding: '4px', boxSizing: 'border-box', background: g.bg, borderRadius: 'var(--r3)' }}><span className={'sw'} style={{ display: 'block', width: '24px', height: '24px', background: 'var(--card)', transform: g.x, borderRadius: 'var(--r3)' }}></span></span></button>
</React.Fragment>)}
<button className={'p'} onClick={r.go.style} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%', minHeight: '64px', padding: '10px var(--rp)', border: '0', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', textAlign: 'left', color: 'var(--fg)', fontSize: '17px' }}><span>{'Giao diện'}</span><span style={{ color: 'var(--mut)' }}>{r.lookName}</span></button>
{r.isAdmin && <button className={'p'} onClick={() => location.assign('/admin')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%', minHeight: '64px', padding: '10px var(--rp)', border: '0', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', textAlign: 'left', color: 'var(--fg)', fontSize: '17px' }}>{'Trang quản trị '}<svg aria-hidden={'true'} width={'22'} height={'22'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.6'} style={{ flex: 'none' }}><path d={'m9 5 7 7-7 7'} /></svg></button>}
<button className={'p'} onClick={r.go.consent} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%', minHeight: '64px', padding: '10px var(--rp)', border: '0', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', textAlign: 'left', color: 'var(--fg)', fontSize: '17px' }}>{'Dữ liệu và quyền xem '}<svg aria-hidden={'true'} width={'22'} height={'22'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.6'} style={{ flex: 'none' }}><path d={'m9 5 7 7-7 7'} /></svg></button>
<button className={'p'} onClick={r.go.login} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%', minHeight: '64px', padding: '10px var(--rp)', border: '0', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', textAlign: 'left', color: 'var(--bad)', fontSize: '17px', fontWeight: '600' }}>{'Đăng xuất'}</button>
</main>
</section>
</>}
{r.v.daily && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '54px 20px 6px 10px' }}><button className={'p'} onClick={r.back} disabled={busy} aria-label={'Quay lại'} style={{ width: '44px', height: '44px', border: '0', background: 'none', display: 'grid', placeItems: 'center' }}><svg aria-hidden={'true'} width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.4'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'m15 5-7 7 7 7'} /></svg></button><p style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>{'Báo cáo hằng ngày'}</p></header>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px', paddingTop: '28px' }}>
<div style={{ display: 'grid', justifyItems: 'center', textAlign: 'center', padding: '150px 0 30px' }}><svg aria-hidden={'true'} width={'64'} height={'64'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'1.4'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'M12 7v5l3 2M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17z'} /></svg><h1 style={{ margin: '18px 0 0', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{'Đang phát triển'}</h1></div>
<button className={'p choice'} onClick={r.wait} aria-pressed={r.waiting} style={{ background: r.waitBg, color: r.waitFg, border: '0', minHeight: '54px', padding: '6px 16px', fontSize: '16px', fontWeight: 'var(--bw)', borderRadius: 'var(--r)', width: '100%' }}>{r.waitLabel}</button>
</main>
</section>
</>}
{r.v.vote && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '54px 20px 6px 10px' }}><button className={'p'} onClick={r.back} disabled={busy} aria-label={'Quay lại'} style={{ width: '44px', height: '44px', border: '0', background: 'none', display: 'grid', placeItems: 'center' }}><svg aria-hidden={'true'} width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.4'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'m15 5-7 7 7 7'} /></svg></button><p style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>{r.voteTitle}</p></header>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px' }}>
<h1 style={{ margin: '0 0 8px', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{'Ghi nhận đồng nghiệp'}</h1>
<p style={{ margin: '0 0 16px', fontSize: '16px', color: '#4A4F72' }}>{r.K.week + '. Mỗi tuần một phiếu, mỗi tháng một ngôi sao.'}</p>
{r.K.award && <div style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', background: 'var(--soft)', borderRadius: 'var(--r)' }}><svg aria-hidden={'true'} width={'28'} height={'28'} viewBox={'0 0 24 24'} fill={'var(--ac)'} style={{ flex: 'none' }}><path d={'M12 3.5l2.6 5.3 5.9.9-4.250 4.100 1 5.800L12 16.900 6.750 19.600l1-5.800L3.500 9.700l5.900-.9z'} /></svg><span style={{ fontSize: '16px' }}>{'Được Phòng ghi nhận ' + r.K.award.m.toLowerCase()}<strong style={{ display: 'block', fontSize: 'calc(18px * var(--cs))', fontFamily: 'var(--fc)', fontWeight: 'var(--cw)' }}>{r.K.award.who}</strong></span></div>}
<h2 className={'sec'}>{'Người được đề cử'}</h2>
<div className={'kinds'}>{(r.votePeople || []).map((k, i_) => <React.Fragment key={i_}><button onClick={k.pick} disabled={busy} aria-pressed={k.on} className={'p kind'}>{k.label}</button></React.Fragment>)}</div>
{r.voteOther && <div className={'up'} style={{ marginTop: '14px' }}><label htmlFor={'bc-ai'} className={'lab'}>{'Tìm người trong Phòng'}</label><input id={'bc-ai'} className={'inp'} value={r.voteFind} onChange={r.setVoteFind} placeholder={'Nhập tên'} /><div className={'kinds'} style={{ marginTop: '10px' }}>{(r.voteFound || []).map((k, i_) => <React.Fragment key={i_}><button onClick={k.pick} aria-pressed={k.on} className={'p kind'}>{k.label}</button></React.Fragment>)}</div></div>}
<h2 className={'sec'}>{'Việc cụ thể trong tuần'}</h2>
<textarea id={'bc-ly-do'} aria-label={'Việc cụ thể trong tuần'} className={'big'} rows={'4'} readOnly={busy} value={r.voteText} onChange={r.setVoteText} placeholder={'Chỉ cách tính trọng lượng tính cước cho người mới, lô hàng không phải tính lại'}></textarea>
{r.K.starUsed ? <p style={{ margin: '14px 0 0', fontSize: '16px', color: 'var(--mut)' }}>{'Ngôi sao tháng này đã dùng cho phiếu khác.'}</p> : <button className={'p'} onClick={r.flipStar} disabled={busy} aria-pressed={r.star} style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', minHeight: '52px', marginTop: '8px', border: '0', background: 'transparent', textAlign: 'left', padding: '0', fontSize: '16px', color: 'var(--fg)' }}><span aria-hidden={'true'} style={{ width: '24px', height: '24px', boxSizing: 'border-box', border: '2px solid var(--ac)', background: r.starBg, flex: 'none' }}><svg aria-hidden={'true'} width={'20'} height={'20'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'4'} style={{ display: 'block' }}><path d={'m4 12 6 6L20 6'} /></svg></span>{r.starLabel}</button>}
{!!r.K.list.length && <><h2 style={{ margin: '26px 0 8px', fontFamily: 'var(--fh)', fontSize: '23px', lineHeight: '1.2', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)' }}>{'Phiếu của bạn ' + r.K.month.toLowerCase()}</h2>
{r.K.list.map((k, i_) => <React.Fragment key={i_}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '12px var(--rp)', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', fontSize: '17px' }}><span><span style={{ display: 'block', fontSize: '15px', color: 'var(--mut)' }}>{k.when}</span>{k.who}</span>{k.star && <svg role={'img'} aria-label={'Có ngôi sao'} width={'22'} height={'22'} viewBox={'0 0 24 24'} fill={'var(--ac)'} style={{ flex: 'none' }}><path d={'M12 3.5l2.6 5.3 5.9.9-4.250 4.100 1 5.800L12 16.900 6.750 19.600l1-5.800L3.500 9.700l5.900-.9z'} /></svg>}</div></React.Fragment>)}</>}
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}>{r.vTell && <div className={r.vShake} aria-live={'polite'} style={{ marginBottom: '8px', background: r.vj.bg, borderRadius: 'var(--r3)', padding: '10px 14px', fontSize: '15px', lineHeight: '1.35' }}><strong style={{ display: 'block', fontSize: '16px' }}>{r.vj.head}</strong>{r.vj.body}</div>}<button className={'p'} onClick={r.sendVote} disabled={busy} aria-busy={r.busy === 'vote'} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{r.voteLabel}</button></div>
</section>
</>}
{r.v.survey && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 'max(8px, calc(58px - var(--safe-top))) 20px 18px' }}>
{r.surveyOpen && <>
<div>
<p style={{ margin: '0', fontSize: '15px', color: '#4A4F72' }}>{r.L.month}</p>
<h1 style={{ margin: '36px 0 14px', fontFamily: 'var(--fh)', fontSize: 'var(--hero)', lineHeight: '1.1', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty', marginTop: '14px' }}>{'Khảo sát về cách tổ chức công việc'}</h1>
<p style={{ margin: '0 0 18px', fontSize: '17px' }}>{'Khảo sát hỏi về cách công việc được tổ chức, không đánh giá cá nhân bạn.'}</p>
<ul style={{ margin: '0', padding: '0 0 0 20px', display: 'grid', gap: '10px', fontSize: '16px' }}>
<li>{'Ẩn danh. Kết quả chỉ tổng hợp cho cả Phòng, không tách theo nhóm.'}</li>
<li>{'Không dùng để xét thưởng hay kỷ luật.'}</li>
<li>{'Nếu câu trả lời cho thấy chưa đọc kỹ câu hỏi, bạn sẽ được yêu cầu trả lời lại.'}</li>
</ul>
</div>
<div>{r.surveyActive && <button className={'p'} onClick={r.startSurvey} style={{ width: '100%', marginTop: '16px', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{'Bắt đầu khảo sát'}</button>}
<button className={'p'} onClick={r.go.results} style={{ border: '0', background: 'transparent', minHeight: '44px', padding: '0', color: 'var(--ac)', fontSize: '16px', fontWeight: '600', width: '100%', marginTop: '4px' }}>Xem kết quả {r.L.past}</button></div>
</>}
{r.surveyDone && <>
<div style={{ margin: 'auto 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
<div className={'pop'} style={{ width: '84px', height: '84px', display: 'grid', placeItems: 'center', background: 'var(--good)', borderRadius: 'var(--r)' }}><svg aria-hidden={'true'} width={'46'} height={'46'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'3.4'}><path d={'m4 12 6 6L20 6'} /></svg></div>
<h1 style={{ margin: '36px 0 14px', fontFamily: 'var(--fh)', fontSize: 'var(--hero)', lineHeight: '1.1', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty', marginTop: '26px' }}>{'Đã nộp khảo sát'}</h1>
<p style={{ margin: '0', fontSize: '17px' }}>{'Kết quả được công bố ngày ' + r.L.opens + '. Phòng sẽ chọn 1 đến 3 vấn đề để cải thiện.'}</p>
</div>
<div style={{ display: 'grid', gap: '6px' }}><button className={'p'} onClick={r.go.hub} style={{ minHeight: '56px', border: '0', background: 'var(--hot)', color: 'var(--fg)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{'Sang tự đánh giá'}</button><button className={'p'} onClick={r.go.results} style={{ border: '0', background: 'transparent', minHeight: '44px', padding: '0', color: 'var(--ac)', fontSize: '16px', fontWeight: '600' }}>Xem kết quả {r.L.past}</button></div>
</>}
</main>
</section>
</>}
{r.v.question && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '10px', padding: '54px 12px 8px' }}>
<button className={'p'} onClick={r.back} disabled={busy} aria-label={'Câu trước'} style={{ width: '44px', height: '44px', border: '0', background: 'transparent', display: 'grid', placeItems: 'center' }}><svg aria-hidden={'true'} width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'3'}><path d={'m15 5-7 7 7 7'} /></svg></button>
<div role={'img'} aria-label={r.qLabel} style={{ flex: '1', height: 'var(--mh)', background: 'var(--trk)', overflow: 'hidden' }}><div className={'bar'} style={{ height: 'var(--mh)', background: 'var(--ac)', transform: r.qBar }}></div></div>
<span style={{ width: '52px', textAlign: 'right', paddingRight: '8px', fontSize: '15px', fontVariantNumeric: 'tabular-nums' }}>{r.qNum}{'/' + r.qTotal}</span>
</header>
<main className={r.qAnim} style={{ flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '20px 20px 34px', overflowY: 'auto' }}>
<div>
<p style={{ margin: '0 0 10px', fontSize: '16px', color: 'var(--mut)' }}>{r.qLead}</p>
<h1 style={{ margin: '0', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.18', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{r.qText}</h1>
</div>
{r.qScale && <>
<div className={'opts'} style={{ display: 'grid', gap: '8px', marginTop: '24px' }}>
{(r.qOpts || []).map((o, i_) => <React.Fragment key={i_}>
<button onClick={o.pick} aria-pressed={o.on} className={'p opt'} style={{ width: o.w, background: o.bg, color: o.fg }}><span className={'ol'}>{o.label}</span>{o.on && <><span className={'pop tk'}><svg aria-hidden={'true'} width={'20'} height={'20'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'4'} style={{ display: 'block' }}><path d={'m4 12 6 6L20 6'} /></svg></span></>}</button>
</React.Fragment>)}
</div>
</>}
{r.qPick && <>
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', marginTop: '24px' }}>
{(r.qOpts || []).map((o, i_) => <React.Fragment key={i_}><button className={'p choice'} onClick={o.pick} aria-pressed={o.on} style={{ textAlign: 'left', background: o.bg, color: o.fg, border: '0', minHeight: '54px', padding: '6px 16px', fontSize: '16px', fontWeight: 'var(--bw)', borderRadius: 'var(--r)' }}>{o.label}</button></React.Fragment>)}
</div>
</>}
{r.qOpen && <>
<div>
<label htmlFor={'doi'} style={{ display: 'block', margin: '16px 0 6px', fontSize: '15px', fontWeight: '600' }}>{'Đề xuất thay đổi'}</label>
<textarea id={'doi'} rows={'5'} readOnly={busy} value={r.wish} onChange={r.setWish} placeholder={'Ví dụ: Planning ghi luôn đơn này cho chuyền nào'} style={{ width: '100%', boxSizing: 'border-box', border: 'var(--inb)', borderRadius: 'var(--inr)', fontSize: '17px', background: 'var(--inbg)', display: 'block', padding: '13px 16px', resize: 'none' }}></textarea>
<button className={'p'} onClick={r.flipWish} aria-pressed={r.wishOn} style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', minHeight: '52px', margin: '6px 0 14px', border: '0', background: 'transparent', textAlign: 'left', padding: '0', fontSize: '16px' }}><span aria-hidden={'true'} style={{ width: '24px', height: '24px', boxSizing: 'border-box', border: '2px solid var(--ac)', background: r.wishBg, flex: 'none' }}><svg aria-hidden={'true'} width={'20'} height={'20'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'4'} style={{ display: 'block' }}><path d={'m4 12 6 6L20 6'} /></svg></span>{'Gửi ẩn danh sang mục Cải tiến'}</button>
<button className={'p'} onClick={r.sendSurvey} disabled={busy} aria-busy={r.busy === 'survey'} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{r.sendLabel}</button>
</div>
</>}
</main>
</section>
</>}
{r.v.results && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '54px 20px 6px 10px' }}><button className={'p'} onClick={r.back} disabled={busy} aria-label={'Quay lại'} style={{ width: '44px', height: '44px', border: '0', background: 'none', display: 'grid', placeItems: 'center' }}><svg aria-hidden={'true'} width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.4'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'m15 5-7 7 7 7'} /></svg></button><p style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>Kết quả khảo sát {r.L.past}</p></header>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px' }}>
<h1 style={{ margin: '0 0 12px', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{r.L.head}</h1>
<p style={{ margin: '0 0 16px', fontSize: '16px', color: '#4A4F72' }}>{r.L.count}</p>
{!!r.scores.length && <>
{(r.scores || []).map((r, i_) => <React.Fragment key={i_}>
<div style={{ padding: '11px var(--rp)', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '17px' }}><span style={{ fontWeight: r.w }}>{r.label}</span><strong style={{ fontVariantNumeric: 'tabular-nums' }}>{r.text}</strong></div>
<div style={{ height: 'var(--bh)', marginTop: '7px', background: 'var(--trk)', overflow: 'hidden' }}><div style={{ height: 'var(--bh)', width: r.width, background: r.bg }}></div></div>
</div>
</React.Fragment>)}
<div style={{ marginTop: '14px', padding: '16px 18px', background: 'var(--warn)', borderRadius: 'var(--r)' }}><strong style={{ fontSize: '16px' }}>{r.L.item}</strong><p style={{ margin: '2px 0 0', fontSize: '16px' }}>{r.itemText}</p></div>
<h2 style={{ margin: '26px 0 8px', fontFamily: 'var(--fh)', fontSize: '23px', lineHeight: '1.2', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)' }}>{'Bộ phận phải chờ nhiều nhất'}</h2>
<p style={{ margin: '0 0 18px', fontSize: '17px' }}>{r.L.wait}</p>
</>}
<button className={'p'} onClick={r.go.kform} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{'Gửi đề xuất cải tiến'}</button>
</main>
</section>
</>}
{r.v.caught && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px', paddingTop: 'max(8px, calc(66px - var(--safe-top)))' }}>
{r.showDots && <><div role={'img'} aria-label={'Các mức bạn vừa chọn'} className={'pop'} style={{ position: 'relative', height: '170px', background: 'var(--hot)', borderRadius: 'var(--r2)' }}>{(r.dots || []).map((d, i_) => <React.Fragment key={i_}><span style={{ position: 'absolute', left: d.x, top: d.y, width: '12px', height: 'var(--bh)', background: 'var(--fg)' }}></span></React.Fragment>)}</div></>}
{(r.clash || []).map((q, i_) => <React.Fragment key={i_}><div className={'up'} style={{ marginBottom: '8px', padding: '16px 20px', background: 'var(--hot)', borderRadius: 'var(--r)' }}><span style={{ fontSize: '15px' }}>{q.no}</span><strong style={{ display: 'block', margin: '2px 0 4px', fontSize: '18px', lineHeight: '1.3' }}>{q.text}</strong><span style={{ fontSize: '16px' }}>{'Bạn chọn: '}{q.pick}</span></div></React.Fragment>)}
<h1 style={{ margin: '36px 0 14px', fontFamily: 'var(--fh)', fontSize: 'var(--hero)', lineHeight: '1.1', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty', marginTop: '26px' }}>{r.caughtHead}</h1>
<p style={{ margin: '0 0 14px', fontSize: '17px' }}>{r.caughtBody}</p>
<p style={{ margin: '0', fontSize: '15px', color: '#4A4F72' }}>{'Việc kiểm tra diễn ra trên máy của bạn, không ai khác biết.'}</p>
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}><button className={'p'} onClick={r.redo} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{r.redoLabel}</button></div>
</section>
</>}
{r.v.void && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px', paddingTop: 'max(8px, calc(66px - var(--safe-top)))', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
<div className={'pop'} style={{ width: '84px', height: '84px', display: 'grid', placeItems: 'center', background: 'var(--fg)', borderRadius: 'var(--r)' }}><svg aria-hidden={'true'} width={'44'} height={'44'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--hot)'} strokeWidth={'3.4'}><path d={'M5 5l14 14M19 5 5 19'} /></svg></div>
<h1 style={{ margin: '36px 0 14px', fontFamily: 'var(--fh)', fontSize: 'var(--hero)', lineHeight: '1.1', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty', marginTop: '26px' }}>{'Phiếu này không được tính'}</h1>
<p style={{ margin: '0', fontSize: '17px' }}>{'Câu trả lời vẫn theo mẫu sau lần nhắc trước. Phiếu được ghi là chưa nộp, bạn có thể làm lại đến ' + r.L.svEnd + '.'}</p>
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}><button className={'p'} onClick={r.go.home} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{'Về trang chủ'}</button></div>
</section>
</>}
{r.v.hub && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', padding: '58px 20px 8px' }}><h1 style={{ margin: '0', fontSize: '30px', lineHeight: '1.1', fontFamily: 'var(--fh)', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)' }}>{'Đánh giá kỳ'}</h1><p style={{ margin: '6px 0 0', fontSize: '16px', color: 'var(--mut)' }}>Kỳ {r.L.cyc}{r.cycleOpen && ', còn ' + r.L.left + ' ngày'}</p></header>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px' }}>
{r.selfTodo && <>
<button className={'p'} onClick={r.go.self} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', minHeight: '76px', padding: '12px 18px', border: '0', textAlign: 'left', background: 'var(--hot)', color: 'var(--fg)', borderRadius: 'var(--r)' }}><span><strong style={{ display: 'block', fontSize: 'calc(19px * var(--cs))', fontFamily: 'var(--fc)', fontWeight: 'var(--cw)' }}>{'Tự đánh giá'}</strong><span style={{ fontSize: '15px' }}>{'Ưu điểm, hạn chế và cam kết'}</span></span><svg aria-hidden={'true'} width={'22'} height={'22'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.6'} style={{ flex: 'none' }}><path d={'m9 5 7 7-7 7'} /></svg></button>
</>}
{r.selfDone && <>
<button className={'p'} onClick={r.go.self} style={{ display: 'flex', alignItems: 'center', gap: '14px', width: '100%', border: '0', textAlign: 'left', color: 'var(--fg)', minHeight: '60px', padding: '8px 16px', background: 'var(--ok)', borderRadius: 'var(--r)' }}><span className={'pop'} style={{ flex: 'none', width: '28px', height: '28px', display: 'grid', placeItems: 'center', background: 'var(--good)', color: '#FFFFFF' }}><svg aria-hidden={'true'} width={'20'} height={'20'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'4'} style={{ display: 'block' }}><path d={'m4 12 6 6L20 6'} /></svg></span><span style={{ fontSize: '17px' }}><strong>{'Đã nộp tự đánh giá.'}</strong>{' Chạm để sửa'}</span></button>
</>}
{r.returned && <>
<button className={'p'} onClick={r.fixIt} style={{ display: 'block', width: '100%', marginTop: '10px', padding: '16px 18px', border: '0', textAlign: 'left', background: 'var(--hot)', color: 'var(--fg)', borderRadius: 'var(--r)' }}><strong style={{ display: 'block', fontSize: 'calc(18px * var(--cs))', fontFamily: 'var(--fc)', fontWeight: 'var(--cw)' }}>{r.back1.t}</strong><span style={{ fontSize: '16px' }}>{'Lý do: ' + r.back1.why}</span></button>
</>}
{r.selfDone && <>
{(r.proofs || []).map((r, i_) => <React.Fragment key={i_}><div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '12px 0', borderBottom: '1px solid var(--line)', fontSize: '16px' }}><span>{r.label}</span><strong style={{ color: r.tone }}>{r.state}</strong></div></React.Fragment>)}
</>}
{r.askLeft && <>
<button className={'p'} onClick={r.go.confirm} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%', minHeight: '64px', padding: '10px var(--rp)', border: '0', borderBottom: '1px solid var(--line)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', textAlign: 'left', color: 'var(--fg)', fontSize: '17px', marginTop: '12px' }}><span><strong>{r.askTitle}</strong><span style={{ display: 'block', fontSize: '15px', color: '#4A4F72' }}>{'Đồng nghiệp đề nghị bạn xác nhận'}</span></span><svg aria-hidden={'true'} width={'22'} height={'22'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.6'} style={{ flex: 'none' }}><path d={'m9 5 7 7-7 7'} /></svg></button>
</>}
<h2 style={{ margin: '26px 0 8px', fontFamily: 'var(--fh)', fontSize: '23px', lineHeight: '1.2', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)' }}>{'Nhận xét đồng nghiệp trong nhóm'}</h2>
<p style={{ margin: '0 0 10px', fontSize: '15px', color: '#4A4F72' }}>{r.peerHint}</p>
{(r.mates || []).map((m, i_) => <React.Fragment key={i_}>
<button className={'p'} onClick={m.open} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%', minHeight: '62px', padding: '10px var(--rp)', border: '0', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', textAlign: 'left', color: 'var(--fg)', fontSize: '17px' }}><span style={{ display: 'flex', alignItems: 'center', gap: '14px' }}><span aria-hidden={'true'} style={{ flex: 'none', width: '40px', height: '40px', display: 'grid', placeItems: 'center', background: m.bg, color: m.fg, fontWeight: '800', borderRadius: 'var(--r3)' }}>{m.initial}</span><strong style={{ fontSize: 'calc(18px * var(--cs))', fontFamily: 'var(--fc)', fontWeight: 'var(--cw)' }}>{m.name}</strong></span><span style={{ fontSize: '15px', fontWeight: '600', color: m.tone }}>{m.note}</span></button>
</React.Fragment>)}
<h2 style={{ margin: '26px 0 8px', fontFamily: 'var(--fh)', fontSize: '23px', lineHeight: '1.2', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)' }}>{'Sau khi kết thúc kỳ'}</h2>
<button className={'p'} onClick={r.go.inbox} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%', minHeight: '64px', padding: '10px var(--rp)', border: '0', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', textAlign: 'left', color: 'var(--fg)', fontSize: '17px' }}><span>{'Nhận xét bạn nhận được'}<span style={{ display: 'block', fontSize: '15px', color: '#4A4F72' }}>{'Từ các kỳ đã kết thúc'}</span></span><svg aria-hidden={'true'} width={'22'} height={'22'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.6'} style={{ flex: 'none' }}><path d={'m9 5 7 7-7 7'} /></svg></button>
</main>
</section>
</>}
{r.v.self && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '54px 20px 6px 10px' }}><button className={'p'} onClick={r.back} disabled={busy} aria-label={'Quay lại'} style={{ width: '44px', height: '44px', border: '0', background: 'none', display: 'grid', placeItems: 'center' }}><svg aria-hidden={'true'} width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.4'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'m15 5-7 7 7 7'} /></svg></button><p style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>Tự đánh giá kỳ {r.L.cyc}</p></header>
<div role={'img'} aria-label={r.stepLabel} style={{ flex: 'none', margin: '4px 20px 0', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px' }}>{(r.marks || []).map((m, i_) => <React.Fragment key={i_}><span style={{ height: 'var(--mh)', background: 'var(--trk)', overflow: 'hidden' }}><span className={'bar'} style={{ display: 'block', height: 'var(--mh)', background: 'var(--ac)', transform: m.x }}></span></span></React.Fragment>)}</div>
<main className={r.sAnim} style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px', paddingTop: '20px' }}>
{r.step1 && <>
<h1 style={{ margin: '0 0 12px', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{'Cam kết kỳ trước đã thực hiện chưa?'}</h1>
<p className={'vow'}>{r.lastPromise}</p>
{r.askKept && <><div style={{ display: 'grid', gap: '8px' }}>{(r.kept || []).map((k, i_) => <React.Fragment key={i_}><button className={'p choice'} onClick={k.pick} aria-pressed={k.on} style={{ textAlign: 'left', background: k.bg, color: k.fg, border: '0', minHeight: '54px', padding: '6px 16px', fontSize: '17px', fontWeight: 'var(--bw)', borderRadius: 'var(--r)' }}>{k.label}</button></React.Fragment>)}</div></>}
{r.askWhy && <>
<div className={'up'}><p style={{ display: 'block', margin: '16px 0 6px', fontSize: '15px', fontWeight: '600' }}>{'Lý do'}</p><div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>{(r.whys || []).map((k, i_) => <React.Fragment key={i_}><button className={'p choice'} onClick={k.pick} aria-pressed={k.on} style={{ background: k.bg, color: k.fg, border: '0', minHeight: '46px', padding: '6px 16px', fontSize: '16px', fontWeight: 'var(--bw)', borderRadius: 'var(--r)' }}>{k.label}</button></React.Fragment>)}</div></div>
</>}
</>}
{r.stepPoint && <>
{(r.selfBlocks || []).map((b, i_) => <React.Fragment key={i_}>
<ReviewPoint key={b.id} b={b} min={r.min} max={r.max} busy={busy} />
{r.sub0 && <><button className={'p'} onClick={b.none} disabled={r.reading} style={{ border: '0', background: 'transparent', minHeight: '44px', padding: '0', color: 'var(--ac)', fontSize: '16px', fontWeight: '600', marginTop: '8px', textDecoration: 'underline', textUnderlineOffset: '3px' }}>{b.noneLabel}</button></>}
</React.Fragment>)}
</>}
{r.step4 && <>
<h1 style={{ margin: '0 0 12px', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{'Cam kết cho kỳ tới'}</h1>
<p style={{ margin: '0 0 16px', fontSize: '16px', color: '#4A4F72' }}>{'Kỳ sau bạn sẽ được hỏi lại cam kết này.'}</p>
<label htmlFor={'neu'} style={{ display: 'block', marginBottom: '6px', fontSize: 'calc(18px * var(--cs))', fontFamily: 'var(--fc)', fontWeight: 'var(--cw)' }}>{'Lần sau, nếu'}</label>
<textarea id={'neu'} aria-describedby={r.pTell ? 'promise-error' : undefined} rows={'2'} readOnly={busy} value={r.iff} onChange={r.setIf} placeholder={'hàng sắp về mà chưa có C/O'} style={{ width: '100%', boxSizing: 'border-box', border: 'var(--inb)', borderRadius: 'var(--inr)', fontSize: '17px', background: 'var(--inbg)', display: 'block', padding: '13px 16px', resize: 'none' }}></textarea>
<label htmlFor={'thi'} style={{ display: 'block', margin: '12px 0 6px', fontSize: 'calc(18px * var(--cs))', fontFamily: 'var(--fc)', fontWeight: 'var(--cw)' }}>{'thì tôi sẽ'}</label>
<textarea id={'thi'} aria-describedby={r.pTell ? 'promise-error' : undefined} rows={'2'} readOnly={busy} value={r.then} onChange={r.setThen} placeholder={'gọi nhà cung cấp xin bản nháp C/O'} style={{ width: '100%', boxSizing: 'border-box', border: 'var(--inb)', borderRadius: 'var(--inr)', fontSize: '17px', background: 'var(--inbg)', display: 'block', padding: '13px 16px', resize: 'none' }}></textarea>
{r.pTell && <><div id="promise-error" className={r.pShake} role="alert" style={{ marginTop: '14px', background: r.pj.bg, borderRadius: 'var(--r3)', padding: '13px 16px', fontSize: '15px' }}><strong style={{ display: 'block', fontSize: '16px' }}>{r.pj.head}</strong>{r.pj.body}</div></>}
</>}
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}>{r.stepPoint && <>{(r.selfBlocks || []).map((b, i_) => <React.Fragment key={i_}>{b.tell && <><div className={b.shake} aria-live={'polite'} style={{ marginBottom: '8px', background: b.j.bg, borderRadius: 'var(--r3)', padding: '10px 14px', fontSize: '15px', lineHeight: '1.35' }}><strong style={{ display: 'block', fontSize: '16px' }}>{b.j.head}</strong>{b.j.body}</div></>}</React.Fragment>)}</>}<button className={'p'} onClick={r.nextSelf} disabled={busy || r.reading} aria-busy={r.busy === 'self'} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{r.selfLabel}</button></div>
</section>
</>}
{r.v.peer && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '54px 20px 6px 10px' }}><button className={'p'} onClick={r.back} disabled={busy} aria-label={'Quay lại'} style={{ width: '44px', height: '44px', border: '0', background: 'none', display: 'grid', placeItems: 'center' }}><svg aria-hidden={'true'} width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.4'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'m15 5-7 7 7 7'} /></svg></button><p style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>{r.peerTitle}</p></header>
<div style={{ flex: 'none', padding: '4px 20px 0' }}><h1 style={{ margin: '0 0 12px', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty', marginBottom: '4px' }}>{r.mate}</h1>{!r.isRedo && <p style={{ margin: '0 0 12px', fontSize: '15px', color: '#4A4F72' }}>{r.mate}{' và quản trị viên xem được nội dung. Không hiện tên người viết.'}</p>}
{!r.isRedo && <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>{(r.sides || []).map((t, i_) => <React.Fragment key={i_}><button className={'p choice'} disabled={busy} onClick={t.pick} aria-pressed={t.on} style={{ background: t.bg, color: t.fg, border: '0', minHeight: '48px', padding: '6px 16px', fontSize: '16px', fontWeight: '700', borderRadius: 'var(--r)' }}>{t.label}</button></React.Fragment>)}</div>}</div>
<main className={r.pAnim} style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px', paddingTop: '16px' }}>
{(r.peerBlocks || []).map((b, i_) => <React.Fragment key={i_}>
<ReviewPoint key={r.mate + b.id} b={b} min={r.min} max={r.max} busy={busy} />
</React.Fragment>)}
{r.sub0 && <>{!r.isRedo && <button className={'p'} onClick={r.skipPeer} disabled={busy || r.reading} aria-busy={r.busy === 'skip'} style={{ border: '0', background: 'transparent', minHeight: '44px', padding: '0', color: 'var(--ac)', fontSize: '16px', fontWeight: '600', marginTop: '8px', textDecoration: 'underline', textUnderlineOffset: '3px' }}>{r.skipLabel}</button>}</>}
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}>{(r.peerBlocks || []).map((b, i_) => <React.Fragment key={i_}>{b.tell && <><div className={b.shake} aria-live={'polite'} style={{ marginBottom: '8px', background: b.j.bg, borderRadius: 'var(--r3)', padding: '10px 14px', fontSize: '15px', lineHeight: '1.35' }}><strong style={{ display: 'block', fontSize: '16px' }}>{b.j.head}</strong>{b.j.body}</div></>}</React.Fragment>)}<button className={'p'} onClick={r.sendPeer} disabled={busy || r.reading} aria-busy={r.busy === 'peer' || r.busy === 'fix'} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{r.peerLabel}</button></div>
</section>
</>}
{r.v.confirm && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '54px 20px 6px 10px' }}><button className={'p'} onClick={r.back} disabled={busy} aria-label={'Quay lại'} style={{ width: '44px', height: '44px', border: '0', background: 'none', display: 'grid', placeItems: 'center' }}><svg aria-hidden={'true'} width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.4'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'m15 5-7 7 7 7'} /></svg></button><p style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>{'Cần bạn xác nhận'}</p></header>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px' }}>
<h1 style={{ margin: '0 0 12px', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{'Việc này có xảy ra không?'}</h1>
<p style={{ margin: '0 0 16px', fontSize: '16px', color: '#4A4F72' }}>{'Chỉ xác nhận sự việc, không đánh giá. Người đề nghị sẽ thấy câu trả lời của bạn.'}</p>
{(r.asks || []).map((a, i_) => <React.Fragment key={i_}>
<article style={{ padding: '16px var(--rp)', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)' }}>
<p style={{ margin: '0', fontSize: '15px', color: '#4A4F72' }}>{a.who}{' ghi nhận là '}{a.kind}</p>
<p style={{ margin: '6px 0 4px', fontSize: 'calc(18px * var(--cs))', lineHeight: '1.35', fontFamily: 'var(--fc)', fontWeight: 'var(--cw)' }}>{a.text}</p>
<p style={{ margin: '0 0 12px', fontSize: '15px', color: '#4A4F72' }}>{a.fact}</p>
<div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>{(a.opts || []).map((o, i_) => <React.Fragment key={i_}><button className={'p choice'} onClick={o.pick} aria-pressed={o.on} style={{ background: o.bg, color: o.fg, border: '0', minHeight: '46px', padding: '6px 14px', fontSize: '15px', fontWeight: 'var(--bw)', borderRadius: 'var(--r)' }}>{o.label}</button></React.Fragment>)}</div>
</article>
</React.Fragment>)}
</main>
</section>
</>}
{r.v.inbox && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '54px 20px 6px 10px' }}><button className={'p'} onClick={r.back} disabled={busy} aria-label={'Quay lại'} style={{ width: '44px', height: '44px', border: '0', background: 'none', display: 'grid', placeItems: 'center' }}><svg aria-hidden={'true'} width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.4'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'m15 5-7 7 7 7'} /></svg></button><p style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>{'Nhận xét bạn nhận được'}</p></header>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px' }}>
<p style={{ margin: '0 0 16px', fontSize: '16px', color: '#4A4F72' }}>{r.inbox.length ? r.L.prev + '. Nếu nội dung không đúng, chọn "Không đúng" để quản trị viên xem lại.' : 'Chưa có nhận xét'}</p>
{(r.inbox || []).map((g, i_) => <React.Fragment key={i_}>
<article style={{ padding: '16px var(--rp)', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)' }}>
<strong style={{ display: 'inline-block', padding: '3px 10px', background: g.tint, fontSize: '15px' }}>{g.kind}</strong>
<p style={{ margin: '10px 0 4px', fontSize: 'calc(18px * var(--cs))', lineHeight: '1.35', fontFamily: 'var(--fc)', fontWeight: 'var(--cw)' }}>{g.text}</p>
<p style={{ margin: '0 0 12px', fontSize: '15px', color: '#4A4F72' }}>{g.ev}</p>
<div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>{(g.opts || []).map((o, i_) => <React.Fragment key={i_}><button className={'p choice'} onClick={o.pick} aria-pressed={o.on} style={{ background: o.bg, color: o.fg, border: '0', minHeight: '44px', padding: '6px 16px', fontSize: '15px', fontWeight: 'var(--bw)', borderRadius: 'var(--r)' }}>{o.label}</button></React.Fragment>)}</div>
</article>
</React.Fragment>)}
</main>
</section>
</>}
{r.v.kaizen && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', padding: '58px 20px 0' }}>
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}><h1 style={{ margin: '0', fontSize: '30px', lineHeight: '1.1', fontFamily: 'var(--fh)', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)' }}>{'Cải tiến'}</h1><button className={'p'} onClick={r.go.kform} style={{ background: 'var(--hot)', color: 'var(--fg)', border: '0', minHeight: '48px', padding: '0 22px', fontSize: '16px', fontWeight: 'var(--bw)', borderRadius: 'var(--r)' }}>{'Đề xuất'}</button></div>
<p style={{ margin: '6px 0 8px', fontSize: '16px', color: 'var(--mut)' }}>{'Mỗi đề xuất được phản hồi trong 7 ngày.'}</p>
<div style={{ display: 'flex', gap: '22px', borderBottom: '1px solid var(--line)' }}>{(r.kTabs || []).map((t, i_) => <React.Fragment key={i_}><button className={'p'} onClick={t.pick} aria-pressed={t.on} style={{ border: '0', background: 'transparent', minHeight: '46px', padding: '0', fontSize: '16px', fontWeight: t.weight, color: t.fg, boxShadow: t.line }}>{t.label}</button></React.Fragment>)}</div>
</header>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px', paddingTop: '0' }}>
{!r.ideas.length && <p role="status" style={{ color: 'var(--mut)' }}>Chưa có đề xuất nào</p>}
{(r.ideas || []).map((i, i_) => <React.Fragment key={i_}>
<article style={{ padding: '8px 0 18px', borderBottom: '1px solid var(--line)' }}>
<button className={'p'} onClick={i.open} style={{ display: 'block', width: '100%', border: '0', background: 'transparent', padding: '10px 0 0', textAlign: 'left' }}>
<strong style={{ display: 'block', fontSize: 'calc(18px * var(--cs))', lineHeight: '1.3', fontFamily: 'var(--fc)', fontWeight: 'var(--cw)' }}>{i.title}</strong>
<span role={'img'} aria-label={i.aria} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '4px', margin: '12px 0 6px' }}>{(i.bars || []).map((b, i_) => <React.Fragment key={i_}><span style={{ height: 'var(--mh)', background: b.bg }}></span></React.Fragment>)}</span>
<span style={{ fontSize: '15px' }}><strong style={{ color: i.tone }}>{i.status}</strong>{' '}<span style={{ color: 'var(--mut)' }}>{i.note}</span></span>
</button>
{i.canVote && <><button className={'p choice'} onClick={i.vote} aria-pressed={i.on} style={{ marginTop: '10px', background: i.bg, color: i.fg, border: '0', minHeight: '44px', padding: '6px 16px', fontSize: '15px', fontWeight: 'var(--bw)', borderRadius: 'var(--r)' }}>{i.voteLabel}</button></>}
</article>
</React.Fragment>)}
</main>
</section>
</>}
{r.v.kform && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '54px 20px 6px 10px' }}><button className={'p'} onClick={r.back} disabled={busy} aria-label={'Quay lại'} style={{ width: '44px', height: '44px', border: '0', background: 'none', display: 'grid', placeItems: 'center' }}><svg aria-hidden={'true'} width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.4'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'m15 5-7 7 7 7'} /></svg></button><p style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>{'Đề xuất mới'}</p></header>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px' }}>
<label htmlFor={'kv'} style={{ display: 'block', margin: '16px 0 6px', fontSize: '15px', fontWeight: '600' }}>{'Vấn đề hiện tại'}</label>
<textarea id={'kv'} rows={'3'} readOnly={busy} value={r.problem} onChange={r.setProblem} placeholder={'Kho không biết trước lô nào về trong ngày'} style={{ width: '100%', boxSizing: 'border-box', border: 'var(--inb)', borderRadius: 'var(--inr)', fontSize: '17px', background: 'var(--inbg)', display: 'block', padding: '13px 16px', resize: 'none' }}></textarea>
<label htmlFor={'kd'} style={{ display: 'block', margin: '16px 0 6px', fontSize: '15px', fontWeight: '600' }}>{'Đề xuất thay đổi'}</label>
<textarea id={'kd'} aria-invalid={r.ideaMissing} aria-describedby={r.ideaMissing ? 'idea-error' : undefined} rows={'3'} readOnly={busy} value={r.idea} onChange={r.setIdea} placeholder={'Mỗi sáng gửi Kho danh sách lô về trong ngày'} style={{ width: '100%', boxSizing: 'border-box', border: 'var(--inb)', borderRadius: 'var(--inr)', fontSize: '17px', background: 'var(--inbg)', display: 'block', padding: '13px 16px', resize: 'none' }}></textarea>
<p style={{ display: 'block', margin: '16px 0 6px', fontSize: '15px', fontWeight: '600' }}>{'Lợi ích'}</p>
<div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>{(r.gains || []).map((g, i_) => <React.Fragment key={i_}><button className={'p choice'} onClick={g.pick} aria-pressed={g.on} style={{ background: g.bg, color: g.fg, border: '0', minHeight: '46px', padding: '6px 16px', fontSize: '16px', fontWeight: 'var(--bw)', borderRadius: 'var(--r)' }}>{g.label}</button></React.Fragment>)}</div>
<button className={'p'} onClick={r.flipAnon} aria-pressed={r.anon} style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', minHeight: '52px', marginTop: '14px', border: '0', background: 'transparent', textAlign: 'left', padding: '0', fontSize: '16px' }}><span aria-hidden={'true'} style={{ width: '24px', height: '24px', boxSizing: 'border-box', border: '2px solid var(--ac)', background: r.anonBg, flex: 'none' }}><svg aria-hidden={'true'} width={'20'} height={'20'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'4'} style={{ display: 'block' }}><path d={'m4 12 6 6L20 6'} /></svg></span>{'Gửi ẩn danh'}</button>
{r.ideaMissing && <><p id="idea-error" role={'alert'} className={r.kShake} style={{ margin: '8px 0 0', padding: '12px 14px', background: 'var(--warn)', borderRadius: 'var(--r3)', fontSize: '15px' }}>{'Cần điền mục "Đề xuất thay đổi".'}</p></>}
</main>
<div style={{ flex: 'none', padding: '10px 20px 30px' }}><button className={'p'} onClick={r.sendIdea} disabled={busy} aria-busy={r.busy === 'idea'} style={{ width: '100%', minHeight: '56px', border: '0', background: 'var(--btn)', color: 'var(--on)', fontSize: '18px', fontWeight: 'var(--bw)', borderRadius: 'var(--br)' }}>{r.ideaLabel}</button></div>
</section>
</>}
{r.v.kview && <>
<section className={r.enter} style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column' }}>
<header style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '54px 20px 6px 10px' }}><button className={'p'} onClick={r.back} disabled={busy} aria-label={'Quay lại'} style={{ width: '44px', height: '44px', border: '0', background: 'none', display: 'grid', placeItems: 'center' }}><svg aria-hidden={'true'} width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'var(--ac)'} strokeWidth={'2.4'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={'m15 5-7 7 7 7'} /></svg></button><p style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>{'Đề xuất'}</p></header>
<main style={{ flex: '1', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 20px 28px' }}>
<h1 style={{ margin: '0 0 12px', fontFamily: 'var(--fh)', fontSize: 'var(--h1)', lineHeight: '1.16', fontWeight: 'var(--hw)', letterSpacing: 'var(--hs)', textWrap: 'pretty' }}>{r.kv.title}</h1>
<p style={{ margin: '0 0 18px', fontSize: '16px' }}><strong style={{ color: r.kv.tone }}>{r.kv.status}</strong>{' '}<span style={{ color: 'var(--mut)' }}>{r.kv.note}</span></p>
<p style={{ margin: '0', padding: '12px var(--rp)', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', fontSize: '17px' }}><strong style={{ display: 'block', fontSize: '15px' }}>{'Vấn đề'}</strong>{r.kv.why}</p>
<p style={{ margin: '0 0 18px', padding: '12px var(--rp)', borderBottom: 'var(--rl)', marginBottom: 'var(--rg)', borderRadius: 'var(--rr)', background: 'var(--rb)', fontSize: '17px' }}><strong style={{ display: 'block', fontSize: '15px' }}>{'Lợi ích'}</strong>{r.kv.gain}</p>
<div style={{ background: 'var(--soft)', padding: '18px 20px', borderRadius: 'var(--r)' }}><strong style={{ fontSize: '15px', color: 'var(--ac)' }}>{'Phản hồi của Phòng'}</strong><p style={{ margin: '4px 0 0', fontSize: '17px' }}>{r.kv.reply}</p></div>
</main>
</section>
</>}
</PhoneView>
  );
}
