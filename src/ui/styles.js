export function installStyles() {
  if (document.getElementById("hk-v65-styles")) return;
  const style = document.createElement("style");
  style.id = "hk-v65-styles";
  style.textContent = `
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
    @media(max-width:560px){#hk-v65-panel{top:auto;right:0;bottom:0;width:100%;max-height:min(78vh,700px);border-radius:20px 20px 0 0;padding:14px}.hk65-place-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.hk65-btn{padding:8px 9px}}
  `;
  document.head.append(style);
}
