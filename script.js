(function(){
  var LANGS=["cs","en","de","nl","pl","uk"], D=window.I18N;
  function pick(){var q=new URLSearchParams(location.search).get("lang");if(q&&LANGS.indexOf(q)>-1)return q;try{var s=localStorage.getItem("ig-lang");if(s&&LANGS.indexOf(s)>-1)return s;}catch(e){}return "cs";}
  function apply(l,push){
    var t=D[l];document.documentElement.lang=l;document.title="INTEGRAZ — Professionals in nature";
    var md=document.querySelector('meta[name="description"]');if(md)md.content=t.heroIntro;
    document.querySelectorAll("[data-i18n]").forEach(function(el){var v=t[el.getAttribute("data-i18n")];if(v!=null)el.textContent=v;});
    document.querySelectorAll("[data-i18n-alt]").forEach(function(el){el.alt=t[el.getAttribute("data-i18n-alt")]||"";});
    document.querySelectorAll("[data-i18n-list]").forEach(function(el){el.innerHTML="";(t[el.getAttribute("data-i18n-list")]||[]).forEach(function(s){var li=document.createElement("li");li.textContent=s;el.appendChild(li);});});
    var vl=document.getElementById("values");vl.innerHTML="";t.valueItems.forEach(function(v,i){var li=document.createElement("li");li.innerHTML='<span class="vn">'+String(i+1).padStart(2,"0")+'</span><h3></h3><p></p>';li.querySelector("h3").textContent=v.name;li.querySelector("p").textContent=v.text;vl.appendChild(li);});
    document.querySelectorAll("[data-lang]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.lang===l?"true":"false");});
    try{localStorage.setItem("ig-lang",l);}catch(e){}
    if(push){var u=new URL(location.href);u.searchParams.set("lang",l);history.replaceState(null,"",u);}
  }
  document.querySelectorAll("[data-lang]").forEach(function(b){b.addEventListener("click",function(){apply(b.dataset.lang,true);});});
  apply(pick(),false);
  var hdr=document.getElementById("hdr");function sc(){hdr.classList.toggle("solid",window.scrollY>40);}window.addEventListener("scroll",sc,{passive:true});sc();
  var bg=document.getElementById("burger"),nav=document.getElementById("nav");
  bg.addEventListener("click",function(){var o=nav.classList.toggle("open");bg.setAttribute("aria-expanded",o);hdr.classList.toggle("menu-open",o);});
  nav.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){nav.classList.remove("open");hdr.classList.remove("menu-open");bg.setAttribute("aria-expanded","false");});});
  var v=document.querySelector(".hero-video");if(v){var p=v.play();if(p&&p.catch)p.catch(function(){});}
  if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{threshold:.12});
    document.querySelectorAll(".card,.timeline li,.values li,.sales-list li,.photo,.mv>div").forEach(function(el){el.classList.add("rv");io.observe(el);});}
})();
