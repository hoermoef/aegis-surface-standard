(function(){
"use strict";
var REQUESTS=[
{id:"northstar",org:"Northstar Logistics",kind:"Verified employer",purpose:"Onboarding for a new role",items:[
{id:"northstar.voice",label:"Voice call",detail:"HR line may phone your number, 08:00–17:00, 30 days"},
{id:"northstar.employment",label:"Employment history",detail:"Confirm past employers on your profile"},
{id:"northstar.id",label:"ID verification",detail:"Yes/no match only — the number itself is never shared"}]},
{id:"meridian",org:"Meridian Bank",kind:"Verified lender",purpose:"Home-loan pre-approval",items:[
{id:"meridian.credit",label:"Credit score",detail:"One-time score band, not the full report"},
{id:"meridian.sms",label:"SMS updates",detail:"Application status messages, 60 days"}]}];
var ALL=[];REQUESTS.forEach(function(r){r.items.forEach(function(i){ALL.push({id:i.id,label:i.label,detail:i.detail,org:r.org});});});
var BLOCKED={calls:14,sms:9,emails:31};
var COLORS={allowed:"var(--ok)",pending:"var(--pend)",denied:"var(--deny)",unfiltered:"var(--unf)"};
var state={surface:"pc",decisions:{},pub:"off",parked:false,overlay:false};

function glyph(s,size){
 size=size||12;var h=size/2,c=COLORS[s],sh;
 if(s==="allowed")sh='<circle cx="'+h+'" cy="'+h+'" r="'+(h-1)+'" fill="'+c+'"/>';
 else if(s==="pending")sh='<polygon points="'+h+',1 '+(size-1)+','+h+' '+h+','+(size-1)+' 1,'+h+'" fill="none" stroke="'+c+'" stroke-width="2"/>';
 else if(s==="denied")sh='<rect x="1" y="1" width="'+(size-2)+'" height="'+(size-2)+'" fill="'+c+'"/>';
 else sh='<polygon points="'+h+',1 '+(size-1)+','+(size-1)+' 1,'+(size-1)+'" fill="'+c+'"/>';
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" style="flex:none" aria-hidden="true">'+sh+'</svg>';
}
function isPublic(){return state.pub==="on";}
function stOf(id){var d=state.decisions[id];return isPublic()?"unfiltered":d==="allow"?"allowed":d==="deny"?"denied":"pending";}
function eff(id){var s=stOf(id);return s==="unfiltered"?"Open to anyone":s==="allowed"?"Allowed":s==="denied"?"Denied":"Denied until you answer";}
function pendingCount(){return ALL.filter(function(i){return stOf(i.id)==="pending";}).length;}
function actions(id,big,mono){
 var dis=isPublic()?" disabled":"";var cls="ab"+(big?" big":"")+(mono?" mono":"");
 var d=state.decisions[id];
 return '<div class="acts"><button type="button" class="'+cls+(d==="allow"?" on-allow":"")+'" data-id="'+id+'" data-d="allow"'+dis+' aria-pressed="'+(d==="allow")+'">'+(mono?"[allow]":"Allow")+'</button>'+
 '<button type="button" class="'+cls+(d==="deny"?" on-deny":"")+'" data-id="'+id+'" data-d="deny"'+dis+' aria-pressed="'+(d==="deny")+'">'+(mono?"[deny]":"Deny")+'</button></div>';
}
function renderTokens(){
 var t=[["allowed","Allowed","Filled circle","Only after an explicit owner Allow"],["pending","Pending","Hollow diamond","Waiting; behaves exactly like Denied"],["denied","Denied","Filled square","Default for everything, incl. no answer"],["unfiltered","Unfiltered","Filled triangle","Owner went public after the one warning"]];
 document.getElementById("tokens").innerHTML=t.map(function(k){return '<div class="card"><div class="nm">'+glyph(k[0],22)+k[1]+'</div><span class="dim small">'+k[2]+'</span><span>'+k[3]+'</span></div>';}).join("");
}
function preview(){
 var pend=pendingCount(),pub=isPublic();
 var shield=pub?"Filters off · Unfiltered":"Default-Deny active · "+pend+" queued";
 var s=state.surface,out="";
 if(s==="windscreen"){
  out='<div class="frame" style="min-height:320px;padding:20px;display:flex;flex-direction:column;justify-content:flex-end;gap:16px">'+
  '<svg viewBox="0 0 400 120" width="100%" height="120" preserveAspectRatio="none" style="position:absolute;top:24px;left:0" aria-hidden="true"><line x1="0" y1="60" x2="400" y2="60" stroke="rgba(63,224,255,.22)"/><polygon points="150,120 195,60 205,60 250,120" fill="rgba(63,224,255,.08)"/><line x1="200" y1="66" x2="200" y2="118" stroke="rgba(63,224,255,.5)" stroke-dasharray="8 8"/></svg>'+
  '<div class="pill" style="position:relative;align-self:center;border-radius:14px;padding:12px 18px;gap:14px;flex-wrap:wrap;max-width:640px">'+glyph(pub?"unfiltered":"denied",18)+
  '<b style="letter-spacing:.04em">'+(shield.toUpperCase())+(!pub&&!state.parked?" · REVIEW WHEN PARKED":"")+'</b>'+
  '<span class="dim small">'+(pub?"No blocking":BLOCKED.calls+" spam calls blocked")+'</span><span style="font-size:28px;font-weight:600">'+(state.parked?"P":"72 km/h")+'</span></div>';
  if(state.parked){
   out+='<div class="card" style="position:relative;background:#070d1a;display:flex;flex-direction:column;gap:10px"><span class="dim small">Parked · large touch targets · one request at a time</span>'+
   ALL.map(function(i){return '<div class="flex between"><div class="flex">'+glyph(stOf(i.id),16)+'<span>'+i.org+' · '+i.label+'</span></div>'+actions(i.id,true)+'</div>';}).join("")+'</div>';
  }
  out+='</div>';
 } else if(s==="game"){
  out='<div class="frame" style="min-height:360px;padding:16px">'+
  '<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:#5d7394;font-size:28px" aria-hidden="true">+</div>'+
  '<div class="pill" style="border-radius:10px">'+glyph(pub?"unfiltered":pend>0?"pending":"denied",14)+'<b style="font-size:.8rem;letter-spacing:.06em">AEGIS · '+(pub?"UNFILTERED":pend+" QUEUED")+'</b></div>'+
  '<div style="position:absolute;right:12px;top:60px;display:flex;flex-direction:column;gap:8px">'+["Comms","Shield","Map","Menu"].map(function(w){return '<div style="width:52px;height:40px;border:1px solid var(--line);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--dim);background:#070d1a">'+w+'</div>';}).join("")+'</div>'+
  '<div class="dim small" style="position:absolute;left:16px;bottom:16px">Shield 82% · Health 100%</div>';
  if(state.overlay){
   out+='<div class="card" style="position:absolute;right:76px;top:60px;width:min(340px,70%);background:#070d1a;display:flex;flex-direction:column;gap:10px;padding:12px"><span class="dim small">Game paused · queue overlay</span>'+
   ALL.map(function(i){return '<div style="display:flex;flex-direction:column;gap:4px"><div class="flex small" style="gap:8px">'+glyph(stOf(i.id),11)+i.org.split(" ")[0]+' · '+i.label+'</div>'+actions(i.id)+'</div>';}).join("")+'</div>';
  }
  out+='</div>';
 } else if(s==="linux"){
  out='<div class="frame" style="font-family:var(--mono);font-size:13px">'+
  '<div class="flex between" style="padding:8px 12px;border-bottom:1px solid var(--line)"><span>[1] [2] [3] [4]</span><span class="flex" style="gap:6px">'+glyph(pub?"unfiltered":"denied",10)+'aegis: '+(pub?"unfiltered":"deny-all · "+pend+" pending")+'</span></div>'+
  '<div style="padding:14px;display:flex;flex-direction:column;gap:8px"><span class="dim">$ aegis queue --tier 4</span>'+
  ALL.map(function(i){return '<div class="flex">'+glyph(stOf(i.id),10)+'<span style="white-space:pre">'+(i.id+"                      ").slice(0,22)+'</span><span class="dim">'+eff(i.id).toLowerCase()+'</span>'+actions(i.id,false,true)+'</div>';}).join("")+
  '<span class="dim">blocked today: calls '+BLOCKED.calls+' · sms '+BLOCKED.sms+' · email '+BLOCKED.emails+'</span>'+
  '<span class="dim">policy: unanswered → deny · expiry 30d · public_override '+(pub?"ON":"off")+'</span></div></div>';
 } else {
  out='<div class="frame" style="padding:16px;display:flex;flex-direction:column;gap:14px">'+
  '<div class="flex between"><b style="font-size:1.15rem">Requests</b><span class="flex dim small" style="gap:8px">'+glyph(pub?"unfiltered":"denied",12)+shield+' · no answer = deny</span></div>'+
  REQUESTS.map(function(r){return '<div class="card" style="background:#070d1a;display:flex;flex-direction:column;gap:10px"><div class="flex between" style="gap:6px"><b>'+r.org+'</b><span class="dim small">'+r.kind+' · '+r.purpose+'</span></div>'+
   r.items.map(function(i){return '<div class="flex between" style="border-top:1px solid var(--line);padding-top:10px"><div style="display:flex;gap:10px;flex:1 1 260px"><div style="padding-top:4px">'+glyph(stOf(i.id),12)+'</div><div style="display:flex;flex-direction:column;gap:2px"><span>'+i.label+' <span class="dim small">· '+eff(i.id)+'</span></span><span class="dim small">'+i.detail+'</span></div></div>'+actions(i.id)+'</div>';}).join("")+'</div>';}).join("")+
  '<div class="flex dim small">'+glyph(pub?"unfiltered":"denied",12)+(pub?"Filters are off. Nothing is being blocked.":"Auto-blocked this week: "+BLOCKED.calls+" spam calls · "+BLOCKED.sms+" scam SMS · "+BLOCKED.emails+" cold emails")+'</div></div>';
 }
 return out;
}
function toggles(){
 var el=document.getElementById("surfaceToggles");
 if(state.surface==="windscreen")el.innerHTML='<label class="switch"><input type="checkbox" id="parkedT"'+(state.parked?" checked":"")+'> Vehicle parked (unlocks review)</label>';
 else if(state.surface==="game")el.innerHTML='<label class="switch"><input type="checkbox" id="overlayT"'+(state.overlay?" checked":"")+'> Open queue overlay (pauses game)</label>';
 else el.innerHTML="";
}
function render(){
 document.getElementById("preview").innerHTML=preview();
 var ans=Object.keys(state.decisions).length,al=0;
 Object.keys(state.decisions).forEach(function(k){if(state.decisions[k]==="allow")al++;});
 document.getElementById("summary").textContent="Answered "+ans+" of "+ALL.length+" · Allowed "+al+" · Everything else is Denied"+(isPublic()?" — but filters are off, so nothing is blocked.":".");
 document.getElementById("pubToggle").checked=state.pub!=="off";
 document.getElementById("warning").hidden=state.pub!=="warning";
 Array.prototype.forEach.call(document.querySelectorAll("#surfaces button"),function(b){b.setAttribute("aria-pressed",String(b.dataset.s===state.surface));});
 toggles();
}
document.getElementById("surfaces").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;state.surface=b.dataset.s;render();});
document.getElementById("preview").addEventListener("click",function(e){var b=e.target.closest("button[data-id]");if(!b||b.disabled||isPublic())return;state.decisions[b.dataset.id]=b.dataset.d;render();});
document.getElementById("surfaceToggles").addEventListener("change",function(e){if(e.target.id==="parkedT")state.parked=e.target.checked;if(e.target.id==="overlayT")state.overlay=e.target.checked;render();});
document.getElementById("pubToggle").addEventListener("change",function(e){state.pub=e.target.checked?(state.pub==="on"?"on":"warning"):"off";render();});
document.getElementById("confirmPub").addEventListener("click",function(){state.pub="on";render();});
document.getElementById("cancelPub").addEventListener("click",function(){state.pub="off";render();});
document.getElementById("reset").addEventListener("click",function(){state.decisions={};state.pub="off";state.parked=false;state.overlay=false;render();});
renderTokens();render();
})();
