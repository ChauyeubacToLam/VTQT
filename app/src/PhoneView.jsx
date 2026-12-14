import React, { useEffect } from 'react';

// Trên iOS, bàn phím có thể chỉ thu nhỏ visualViewport, còn 100dvh vẫn giữ nguyên.
function usePhoneViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.getElementById('root');
    let frame;
    function update() {
      const field = document.activeElement;
      const editing = field?.matches('textarea, input:not([type=file])');
      const keyboard = editing && viewport.scale === 1 && innerHeight - viewport.height > 100;
      if (!keyboard) {
        root.style.removeProperty('--visible-height');
        root.removeAttribute('data-keyboard');
        return;
      }
      root.style.setProperty('--visible-height', viewport.height + 'px');
      root.setAttribute('data-keyboard', '');
      field.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    viewport.addEventListener('resize', schedule);
    root.addEventListener('focusin', schedule);
    root.addEventListener('focusout', schedule);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('resize', schedule);
      root.removeEventListener('focusin', schedule);
      root.removeEventListener('focusout', schedule);
      root.style.removeProperty('--visible-height');
      root.removeAttribute('data-keyboard');
    };
  }, []);
}

// Lưu vị trí trước khi React thay nội dung và khôi phục trước khi trình duyệt vẽ.
class Screens extends React.Component {
  root = React.createRef();
  positions = new Map();
  getSnapshotBeforeUpdate(prev) {
    if (prev.page === this.props.page) return null;
    const main = this.root.current.querySelector('main');
    if (main) this.positions.set(prev.page, main.scrollTop);
    return this.props.restore ? this.positions.get(this.props.page) || 0 : 0;
  }
  componentDidUpdate(prev, state, top) {
    if (top !== null) {
      const main = this.root.current.querySelector('main');
      if (main) main.scrollTop = top;
    }
    if (prev.notice !== this.props.notice) {
      this.root.current.querySelector('main [role="alert"]')?.scrollIntoView({ block: 'nearest' });
    }
  }
  render() {
    return <div ref={this.root} style={{ position: 'relative', flex: '1', minHeight: '0', overflow: 'hidden' }}>{this.props.children}</div>;
  }
}

export default function PhoneView({ r, page, restore, notice, children }) {
  usePhoneViewport();
  return (
<div className={`T ${r.cls}`} style={{ position: 'relative', width: '390px', height: '844px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', fontSize: '16px', lineHeight: '1.4', overflow: 'hidden' }}>
<Screens page={page} restore={restore} notice={notice}>{children}</Screens>
{r.toast && <><div role={'status'} className={'up'} style={{ position: 'absolute', left: '20px', right: '20px', bottom: '98px', zIndex: '5', padding: '15px 18px', background: 'var(--fg)', color: 'var(--on)', fontSize: '16px', fontWeight: '600', borderRadius: 'var(--r)' }}>{r.toast}</div></>}
{r.showNav && <>
{r.th.A && <><nav aria-label={'Điều hướng chính'} style={{ flex: 'none', display: 'grid', gridTemplateColumns: r.navCols, padding: '8px 10px 26px', background: '#FBFBFD', boxShadow: '0 -0.5px 0 #C9CCD8' }}>{(r.tabs || []).map((t, i_) => <React.Fragment key={i_}><button className={'p'} onClick={t.pick} aria-current={t.cur} style={{ display: 'grid', justifyItems: 'center', gap: '3px', minHeight: '50px', border: '0', background: 'none', padding: '0', fontSize: '11px', fontWeight: '500', color: t.ca }}><span className={t.cls} style={{ height: '26px' }}><svg aria-hidden={'true'} width={'26'} height={'26'} viewBox={'0 0 24 24'} fill={'none'} stroke={'currentColor'} strokeWidth={'2'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={t.d} /></svg></span>{t.label}</button></React.Fragment>)}</nav></>}
{r.th.B && <><nav aria-label={'Điều hướng chính'} style={{ flex: 'none', padding: '0 28px 30px', background: '#FFFFFF' }}><div style={{ position: 'relative', display: 'grid', gridTemplateColumns: r.navCols }}><span aria-hidden={'true'} className={'ind'} style={{ position: 'absolute', left: '0', top: '0', width: r.navW, height: '2px', transform: r.tabX, display: 'grid', justifyItems: 'center' }}><span style={{ width: '44px', height: '2px', background: 'var(--fg)' }}></span></span>{(r.tabs || []).map((t, i_) => <React.Fragment key={i_}><button className={'p'} onClick={t.pick} aria-current={t.cur} style={{ minHeight: '50px', border: '0', background: 'none', padding: '6px 0 0', fontSize: '15px', fontWeight: t.w, color: t.cb }}>{t.label}</button></React.Fragment>)}</div></nav></>}
{r.th.C && <><nav aria-label={'Điều hướng chính'} style={{ flex: 'none', margin: '0 14px 26px', padding: '6px', borderRadius: '34px', background: '#16123A' }}><div style={{ position: 'relative', display: 'grid', gridTemplateColumns: r.navCols }}><span aria-hidden={'true'} className={'ind'} style={{ position: 'absolute', left: '0', top: '0', width: r.navW, height: '58px', borderRadius: '28px', background: '#FFFFFF', transform: r.tabX }}></span>{(r.tabs || []).map((t, i_) => <React.Fragment key={i_}><button className={'p'} onClick={t.pick} aria-current={t.cur} style={{ position: 'relative', minHeight: '58px', border: '0', background: 'none', padding: '0', display: 'grid', justifyItems: 'center', alignContent: 'center', gap: '1px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap', color: t.cc }}><span className={t.cls} style={{ height: '26px' }}><svg aria-hidden={'true'} width={'26'} height={'26'} viewBox={'0 0 24 24'} fill={'none'} stroke={'currentColor'} strokeWidth={'2.3'} strokeLinecap={'round'} strokeLinejoin={'round'}><path d={t.d} /></svg></span>{t.label}</button></React.Fragment>)}</div></nav></>}
</>}
</div>
  );
}
