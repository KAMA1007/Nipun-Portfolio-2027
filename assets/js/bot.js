// Rule-based assistant: API key ona na.
const RULES=[
 [/project|work|hadapu|වැඩ/i,()=>[...document.querySelectorAll("#projects h3")].map(x=>"• "+x.textContent).join("\n")],
 [/skill|tech|puluwan|dannawa/i,()=>"Windows, Linux, networking, Python, C# .NET, React, TypeScript, Firebase and n8n."],
 [/contact|number|email|whatsapp|hire|price|gana/i,()=>"WhatsApp: +94 77 985 6295\nEmail: nipundilshan690@gmail.com"],
 [/service|repair|network|website|hadala/i,()=>"KAMA IT Solutions does computer repair, network setup and websites. Message on WhatsApp for a quote."],
 [/stud|degree|ucsc|campus|igena/i,()=>"BIT at UCSC, plus a hardware and networking diploma from the National Youth Services Council."],
 [/job|intern|experience|rassawa/i,()=>"IT Intern at Kahawatte Plantations PLC since December 2026."],
 [/\b(hi|hello|hey|ayubowan)\b|kohomada/i,()=>"Hi! Ask me about projects, skills, services or contact details."]
];
const chat=document.getElementById("chat"),log=document.getElementById("log"),q=document.getElementById("q");
function say(t,u){const p=document.createElement("p");p.textContent=t;if(u)p.className="u";log.append(p);log.scrollTop=log.scrollHeight}
function open(){chat.hidden=false;if(!log.children.length)say("Hi! Ask me about projects, skills or contact.");q.querySelector("input").focus()}
document.getElementById("open").onclick=open;
document.getElementById("close").onclick=()=>chat.hidden=true;
// Worker eka deploy karata passe URL eka methana danna.
const AI_URL="https://lively-poetry-b3e4.nipundilshan690.workers.dev/";
function rules(t){const r=RULES.find(([re])=>re.test(t));return r?r[1]():"Mata eka therune na. Please ask Nipun on WhatsApp."}
q.onsubmit=async e=>{e.preventDefault();const i=q.querySelector("input"),t=i.value.trim();if(!t)return;i.value="";say(t,1);
  if(!AI_URL)return say(rules(t));
  try{const r=await fetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({q:t})});
    if(!r.ok)throw 0;const d=await r.json();if(!d.answer)throw 0;say(d.answer)}
  catch{say(rules(t))}
};
