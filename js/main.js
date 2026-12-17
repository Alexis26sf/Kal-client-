// Cambia esta URL por la de tu Worker de Cloudflare (no es secreta).
const SOPORTE_URL="https://kal-soporte.alexissaavedraf26.workers.dev";
const VERSIONES=["1.8","1.8.9","1.12.2","1.16.5","1.17.1","1.18.2","1.19.2","1.19.4","1.20.1","1.20.2","1.20.4","1.20.6","1.21","1.21.1","1.21.3","1.21.4","1.21.5","1.21.8","1.21.10"];
let datosVersion=null;
function toast(mensaje){
  const t=document.getElementById("toast");
  t.textContent=mensaje;t.classList.add("mostrar");
  clearTimeout(t._timer);t._timer=setTimeout(()=>t.classList.remove("mostrar"),3600);
}
const temaGuardado=localStorage.getItem("kal-tema");
if(temaGuardado)document.documentElement.dataset.tema=temaGuardado;
document.getElementById("temaBtn").addEventListener("click",()=>{
  const nuevo=document.documentElement.dataset.tema==="oscuro"?"claro":"oscuro";
  document.documentElement.dataset.tema=nuevo;
  localStorage.setItem("kal-tema",nuevo);
});
const menuBtn=document.getElementById("menuBtn"),navLinks=document.getElementById("navLinks");
menuBtn.addEventListener("click",()=>{
  const abierto=navLinks.classList.toggle("abierto");
  menuBtn.setAttribute("aria-expanded",abierto);
});
navLinks.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>navLinks.classList.remove("abierto")));
const pista=document.getElementById("marquesina");
pista.innerHTML=[...VERSIONES,...VERSIONES].map(v=>"<span>"+v+"</span>").join("");
const contenedorVersiones=document.getElementById("versiones");
VERSIONES.forEach(v=>{
  const chip=document.createElement("button");
  chip.className="version-chip";chip.textContent=v;
  chip.addEventListener("click",()=>{
    contenedorVersiones.querySelectorAll(".activa").forEach(c=>c.classList.remove("activa"));
    chip.classList.add("activa");
    toast("KAL Client soporta Minecraft "+v);
  });
  contenedorVersiones.appendChild(chip);
});
async function cargarVersion(){
  try{
    const respuesta=await fetch("data/version.json",{cache:"no-store"});
    if(!respuesta.ok)throw new Error(respuesta.status);
    datosVersion=await respuesta.json();
  }catch(e){
    datosVersion={version:"0.4.0-beta",sistema:"Windows 10/11 (64 bits)",tamano:"Por confirmar",
      downloadUrl:"",discordUrl:"",notas:"",historial:[]};

  }
  document.querySelectorAll("[data-version]").forEach(el=>el.textContent=datosVersion.version);
  document.querySelector("[data-sistema]").textContent=datosVersion.sistema||"Windows";
  document.querySelector("[data-tamano]").textContent=datosVersion.tamano||"Por confirmar";
  document.querySelector("[data-notas]").textContent=datosVersion.notas||"";
  document.querySelector("[data-descarga-aviso]").textContent=
    datosVersion.downloadUrl?"":"La descarga todavia no esta publicada.";
  const historial=document.getElementById("historial");
  (datosVersion.historial||[]).forEach(h=>{
    const li=document.createElement("li");
    const fuerte=document.createElement("strong");fuerte.className="mono";fuerte.textContent=h.version;
    li.appendChild(fuerte);
    li.appendChild(document.createTextNode(" "+(h.fecha||"")));
    li.appendChild(document.createElement("br"));
    li.appendChild(document.createTextNode(h.notas||""));
    historial.appendChild(li);
  });
}
cargarVersion();
document.querySelectorAll("[data-descargar]").forEach(btn=>{
  btn.addEventListener("click",()=>{
    if(datosVersion&&datosVersion.downloadUrl){
      window.location.href=datosVersion.downloadUrl;
    }else{
      toast("La descarga todavia no esta publicada. Pon tu enlace en data/version.json");
      document.getElementById("descargas").scrollIntoView({behavior:"smooth"});
    }
  });
});
function abrirDiscord(){
  if(datosVersion&&datosVersion.discordUrl)window.open(datosVersion.discordUrl,"_blank");
  else toast("El Discord todavia no esta publicado. Pon tu invitacion en data/version.json");
}
document.getElementById("discordBtn").addEventListener("click",abrirDiscord);
document.getElementById("discordBtn2").addEventListener("click",abrirDiscord);
document.getElementById("reporteForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const aviso=document.getElementById("reporteAviso");
  const boton=e.target.querySelector("button[type=submit]");
  const f=new FormData(e.target);
  boton.disabled=true;
  aviso.textContent="Enviando...";
  try{
    const respuesta=await fetch(SOPORTE_URL,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        version:String(f.get("version")||"").trim(),
        loader:String(f.get("loader")||"").trim(),
        detalle:String(f.get("detalle")||"").trim()
      })
    });
    if(!respuesta.ok)throw new Error(respuesta.status);
    aviso.textContent="ENVIADO A SOPORTE";
    e.target.reset();
  }catch(err){
    aviso.textContent="No se pudo enviar el reporte. Intenta de nuevo.";
  }finally{
    boton.disabled=false;
  }
});
const visor=document.getElementById("visor"),visorImg=document.getElementById("visorImg");
document.querySelectorAll("[data-ampliar]").forEach(img=>{
  img.addEventListener("click",()=>{visorImg.src=img.src;visorImg.alt=img.alt;visor.hidden=false;});
});
document.getElementById("visorCerrar").addEventListener("click",()=>visor.hidden=true);
visor.addEventListener("click",e=>{if(e.target===visor)visor.hidden=true;});
document.addEventListener("keydown",e=>{if(e.key==="Escape")visor.hidden=true;});
const pasos=document.querySelectorAll(".flujo-paso");let pasoActual=0;
setInterval(()=>{
  pasos[pasoActual].classList.remove("activo");
  pasoActual=(pasoActual+1)%pasos.length;
  pasos[pasoActual].classList.add("activo");
},1600);
const observador=new IntersectionObserver(entradas=>{
  entradas.forEach(en=>{if(en.isIntersecting){en.target.classList.add("visible");observador.unobserve(en.target);}});
},{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>observador.observe(el));
const resplandor=document.getElementById("resplandor");
document.addEventListener("pointermove",e=>{
  resplandor.style.left=e.clientX+"px";resplandor.style.top=e.clientY+"px";
});
document.getElementById("anio").textContent=new Date().getFullYear();
