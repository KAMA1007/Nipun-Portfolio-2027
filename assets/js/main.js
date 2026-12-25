const list=document.getElementById("projects"),filters=document.getElementById("filters");
function show(cat){
  list.innerHTML=PROJECTS.filter(p=>cat==="All"||p.cat===cat).map(p=>`<article class="card">
  ${p.img?`<img src="assets/img/projects/${p.img}.webp" alt="${p.name} screenshot" loading="lazy">`:`<div class="ph">${p.cat}</div>`}
  <h3>${p.name}</h3><p>${p.text}</p><small>${p.tech}</small>${p.repo?`<a href="${gh+p.repo}" target="_blank" rel="noopener">View code</a>`:""}</article>`).join("");
  [...filters.children].forEach(b=>b.setAttribute("aria-pressed",b.textContent===cat));
}
["All",...new Set(PROJECTS.map(p=>p.cat))].forEach(c=>{const b=document.createElement("button");b.textContent=c;b.onclick=()=>show(c);filters.append(b)});
show("All");
document.getElementById("form").onsubmit=async e=>{
  e.preventDefault();const f=e.target,s=document.getElementById("status");s.textContent="Sending…";
  try{const r=await fetch("https://api.web3forms.com/submit",{method:"POST",body:new FormData(f)});
    if(!r.ok)throw 0;f.reset();s.textContent="Message sent."}
  catch{s.textContent="Could not send. Please use WhatsApp or email."}
};
