export function installStyles() {
  if (document.getElementById("hk-v65-styles")) return;
  const style = document.createElement("style");
  style.id = "hk-v65-styles";
  style.textContent = `
    header > div:first-child > div:first-child{background-color:transparent!important;background-image:url("./assets/humankinda-mark.png");background-size:cover;background-position:center}
    header > div:first-child > div:first-child>div{display:none}
    #hk-v63-guide,#hk-v63-guide-launch{display:none!important}
    .hk-menu-launch{display:grid;place-items:center;width:30px;height:30px;margin-left:4px;border:0;border-radius:10px;background:#f2e8d8;color:#2b2118;font-size:22px;line-height:1;cursor:pointer}
    .hk-menu-launch:hover{background:#e5efdc}.hk-menu-launch:focus-visible{outline:3px solid #315e20;outline-offset:2px}
    #hk-start-screen{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;padding:22px;box-sizing:border-box;background:radial-gradient(ellipse at 18% 20%,rgba(126,217,87,.18),transparent 36%),radial-gradient(ellipse at 82% 78%,rgba(246,202,104,.18),transparent 32%),rgba(246,239,230,.97);backdrop-filter:blur(10px);color:#2b2118;font-family:system-ui,sans-serif}
    #hk-start-screen[hidden]{display:none}.hk-start-card{width:min(440px,100%);text-align:center;padding:34px 28px 26px;border:1px solid #e2d8ca;border-radius:30px;background:rgba(255,253,249,.9);box-shadow:0 24px 70px rgba(43,33,24,.12)}
    .hk-start-logo{display:block;width:136px;height:136px;object-fit:contain;margin:0 auto 4px}.hk-start-brand{font-size:36px;font-weight:850;letter-spacing:-1.7px;line-height:1.1}
    .hk-start-tagline{margin:9px 0 24px;color:#64574b;font-size:15px}.hk-start-actions{display:grid;gap:9px}
    .hk-start-primary,.hk-start-secondary,.hk-start-continue{min-height:46px;padding:11px 16px;border-radius:14px;font:750 13px system-ui;cursor:pointer}
    .hk-start-primary{border:1px solid #315e20;background:#315e20;color:#fff}.hk-start-primary:hover{background:#244918}
    .hk-start-secondary,.hk-start-continue{border:1px solid #d8cdbf;background:#fff;color:#30261d}.hk-start-secondary:hover,.hk-start-continue:hover{border-color:#598a38;background:#f4f9ef}
    .hk-start-foot{display:block;margin-top:19px;color:#786b5e;font-size:11px}
    .hk-tour-card{position:fixed;left:24px;bottom:24px;width:min(390px,calc(100vw - 32px));box-sizing:border-box;padding:17px 18px;border:1px solid #ddd2c5;border-radius:20px;background:#fffdf9;color:#2b2118;box-shadow:0 14px 40px rgba(43,33,24,.2)}
    .hk-tour-top{display:flex;align-items:center;justify-content:space-between;color:#5b7f3b;font-size:10px;font-weight:800;letter-spacing:.07em}.hk-tour-close{border:0;background:transparent;color:#64574b;font-size:24px;cursor:pointer}
    .hk-tour-card h2{margin:11px 0 3px;font-size:19px;letter-spacing:-.3px}.hk-tour-card p{margin:0;color:#5f5348;font-size:13px}.hk-tour-actions{display:flex;justify-content:flex-end;gap:7px;margin-top:14px}
    .hk65-launch,.hk65-btn{border:1px solid #d8cdbf;background:#fffdf9;color:#30261d;border-radius:999px;padding:8px 11px;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer}
    .hk65-launch{margin-left:5px;white-space:nowrap}.hk65-launch:hover,.hk65-btn:hover{border-color:#4c8a2e;background:#f1f8ea}
    .hk65-btn:focus-visible,.hk65-launch:focus-visible,#hk-v65-panel button:focus-visible,#hk-v65-panel select:focus-visible{outline:3px solid #326719;outline-offset:2px}
    .hk65-btn:disabled{cursor:not-allowed;opacity:.55}.hk65-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .hk65-head strong{font-size:15px}.hk65-head small{display:block;margin-top:3px;color:#66594d;font-size:11px}
    .hk65-close{border:0;border-radius:50%;background:#eee5d9;color:#30261d;width:34px;height:34px;font-size:22px;cursor:pointer}
    #hk-v65-panel{position:fixed;z-index:7100;top:76px;right:12px;width:min(460px,calc(100vw - 24px));max-height:calc(100vh - 92px);overflow:auto;box-sizing:border-box;padding:16px;background:#fffdf9;color:#30261d;border:1px solid #d8cdbf;border-radius:20px;box-shadow:0 14px 40px rgba(43,33,24,.24);font:13px/1.45 system-ui,sans-serif}
    #hk-v65-panel[hidden]{display:none}#hk-v65-panel nav{display:flex;gap:5px;overflow:auto;margin:14px 0 11px;padding:1px}
    #hk-v65-panel nav button{border:0;border-radius:999px;background:#eee5d9;color:#514337;padding:8px 10px;white-space:nowrap;font:700 11px system-ui;cursor:pointer}
    #hk-v65-panel nav button.selected{background:#315e20;color:#fff}#hk-v65-panel nav button:focus-visible{outline:3px solid #315e20}
    .hk65-content{display:grid;gap:9px}.hk65-card{padding:12px;border:1px solid #e3d9cd;border-radius:14px;background:#fff}
    .hk65-card p,.hk65-muted{margin:5px 0;color:#5f5348;font-size:12px}.hk65-card small{display:block;margin-top:7px;color:#51463c;font-size:11px}
    .hk65-stats{margin-top:5px;color:#564b40;font-size:11px}.hk65-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
    .hk65-field{display:grid;gap:4px;margin-top:8px;color:#4a3d31;font-size:11px;font-weight:700}
    .hk65-field select{min-height:34px;border:1px solid #cfc3b5;border-radius:8px;padding:6px 9px;background:#fff;color:#30261d;font:12px system-ui}
    .hk65-meter{height:6px;margin-top:7px;border-radius:8px;background:#ebe4dc;overflow:hidden}.hk65-meter i{display:block;height:100%;border-radius:8px;background:#598a38}
    .hk65-place-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.hk65-place{min-height:58px;border:1px solid #ded4c9;border-radius:12px;background:#fff;color:#30261d;font:700 11px system-ui;cursor:pointer}
    .hk65-place span{display:block;font-size:18px}.hk65-place.active{background:#315e20;color:#fff;border-color:#315e20}
    @media(max-width:560px){#hk-start-screen{padding:14px}.hk-start-card{padding:26px 20px 21px}.hk-start-logo{width:112px;height:112px}.hk-start-brand{font-size:32px}.hk-tour-card{left:10px;bottom:10px;width:calc(100vw - 20px)}#hk-v65-panel{top:auto;right:0;bottom:0;width:100%;max-height:min(78vh,700px);border-radius:20px 20px 0 0;padding:14px}.hk65-place-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.hk65-btn{padding:8px 9px}}
  `;
  document.head.append(style);
}
