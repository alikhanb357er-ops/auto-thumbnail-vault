const $=s=>document.querySelector(s);
let videos=[],category="All",active=null;
const labels=["All","Cars — High Impact","Face + Scene","Crime & Investigation","World Power & Conflict"];
const shortLabels={"Cars — High Impact":"CARS","Face + Scene":"FACE + SCENE","Crime & Investigation":"CRIME","World Power & Conflict":"WORLD CLASH"};
const imageUrl=id=>`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
function imageMarkup(v,large=false){
  const cls=large?"largeimage":"thumb";
  return `<img class="${cls}" data-id="${v.id}" src="${imageUrl(v.id)}" alt="${v.title.replaceAll('"',"&quot;")}" loading="lazy" onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src='https://i.ytimg.com/vi/${v.id}/hqdefault.jpg'}else{this.closest('.card')?.classList.add('image-unavailable')}">`;
}
function drawFilters(){
  $("#filters").innerHTML=labels.map(c=>{
    const n=c==="All"?videos.length:videos.filter(v=>v.category===c).length;
    return `<button type="button" class="${c===category?"active":""}" data-cat="${c}"><span>${shortLabels[c]||c}</span><small>${n}</small></button>`;
  }).join("");
}
function render(){
  const q=$("#search").value.trim().toLowerCase();
  const list=videos.filter(v=>(category==="All"||v.category===category)&&[v.title,v.channel,v.category,v.pattern].join(" ").toLowerCase().includes(q));
  $("#total").textContent=videos.length;
  $("#resultCount").textContent=`${list.length} / ${videos.length} SHOWN`;
  $("#heading").textContent=category==="All"?"All visual styles":category;
  $("#empty").hidden=list.length>0;
  $("#grid").innerHTML=list.map(v=>`
    <article class="card" data-id="${v.id}">
      <button class="imagebutton" type="button" data-open="${v.id}" aria-label="Enlarge thumbnail: ${v.title.replaceAll('"',"&quot;")}">
        ${imageMarkup(v)}
        <span class="zoom">EXPAND <b>↗</b></span>
      </button>
      <div class="cardbody">
        <div class="cardmeta"><span class="tag">${shortLabels[v.category]||v.category}</span><span class="index">${String(videos.indexOf(v)+1).padStart(3,"0")}</span></div>
        <h3>${v.title}</h3>
        <div class="cardfoot"><span class="channel">${v.channel}</span><span class="pattern">${v.pattern}</span></div>
      </div>
    </article>`).join("");
}
function openPreview(v){
  active=v;
  $("#large").src=imageUrl(v.id);
  $("#large").onerror=()=>{ $("#large").onerror=null; $("#large").src=`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`; };
  $("#large").alt=v.title;
  $("#mcat").textContent=shortLabels[v.category]||v.category;
  $("#mtitle").textContent=v.title;
  $("#mchannel").textContent=v.channel;
  $("#mpattern").textContent=v.pattern;
  $("#modal").hidden=false;
  document.body.classList.add("modal-open");
}
function closePreview(){
  $("#modal").hidden=true;
  document.body.classList.remove("modal-open");
}
$("#filters").addEventListener("click",e=>{
  const b=e.target.closest("[data-cat]"); if(!b)return;
  category=b.dataset.cat; drawFilters(); render();
});
$("#search").addEventListener("input",render);
$("#grid").addEventListener("click",e=>{
  const b=e.target.closest("[data-open]"); if(!b)return;
  const v=videos.find(x=>x.id===b.dataset.open); if(v)openPreview(v);
});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closePreview));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#modal").hidden)closePreview();});
fetch("./thumbnails.json?v=20261220-verify2",{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("Dataset not found");return r.json();}).then(d=>{
  videos=Array.isArray(d.videos)?d.videos:[];
  drawFilters(); render();
}).catch(()=>{
  $("#grid").innerHTML='<div class="loaderror">The thumbnail library could not load. Refresh the page.</div>';
});
