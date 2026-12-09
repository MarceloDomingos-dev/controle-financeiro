// Roda antes de tudo: impede o app de ser aberto dentro de outro site (clickjacking) e bloqueia o zoom por pinça.
if(window.top!==window.self){try{window.top.location.replace(window.self.location.href)}catch(e){document.documentElement.style.display="none"}}
document.addEventListener("gesturestart",e=>e.preventDefault());document.addEventListener("gesturechange",e=>e.preventDefault());document.addEventListener("touchmove",e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
