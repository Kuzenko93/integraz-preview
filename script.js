(function(){
  var LANGS=["cs","en","de","nl","pl","uk"],D=window.I18N,doc=document.documentElement;
  function pick(){var q=new URLSearchParams(location.search).get("lang");if(q&&LANGS.indexOf(q)>-1)return q;try{var s=localStorage.getItem("ig-lang");if(LANGS.indexOf(s)>-1)return s;}catch(e){}return "cs";}
  var cur;
  function apply(l,push){
    var t=D[l];cur=l;doc.lang=l;
    document.querySelector('meta[name="description"]').content=t.heroIntro;
    document.querySelectorAll("[data-i18n]").forEach(function(el){var v=t[el.getAttribute("data-i18n")];if(v!=null)el.textContent=v;});
    document.querySelectorAll("[data-i18n-alt]").forEach(function(el){el.alt=t[el.getAttribute("data-i18n-alt")]||"";});
    document.querySelectorAll("[data-i18n-aria]").forEach(function(el){el.setAttribute("aria-label",t[el.getAttribute("data-i18n-aria")]||"");});
    document.querySelectorAll("[data-i18n-join]").forEach(function(el){el.innerHTML="";(t[el.getAttribute("data-i18n-join")]||[]).forEach(function(s){var m=s.match(/^([\d\s\u00a0.,]+)\s*(.*)$/),sp=document.createElement("span");if(m){var b=document.createElement("strong");b.textContent=m[1].trim();sp.appendChild(b);sp.appendChild(document.createTextNode(" "+m[2]));}else sp.textContent=s;el.appendChild(sp);});});
    var dl=document.getElementById("values");dl.innerHTML="";t.valueItems.forEach(function(v){var d=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=v.name;dd.textContent=v.text;d.appendChild(dt);d.appendChild(dd);dl.appendChild(d);});
    document.getElementById("langCur").textContent=l.toUpperCase();
    document.getElementById("langBtn").setAttribute("aria-label",t.langLbl+": "+l.toUpperCase());
    document.querySelectorAll("[data-lang]").forEach(function(b){b.setAttribute("aria-selected",b.dataset.lang===l?"true":"false");});
    try{localStorage.setItem("ig-lang",l);}catch(e){}
    if(push){var u=new URL(location.href);u.searchParams.set("lang",l);history.replaceState(null,"",u);}
  }
  var lb=document.getElementById("langBtn"),ll=document.getElementById("langList");
  function closeLang(){ll.hidden=true;lb.setAttribute("aria-expanded","false");}
  lb.addEventListener("click",function(e){e.stopPropagation();var o=ll.hidden;ll.hidden=!o;lb.setAttribute("aria-expanded",o?"true":"false");if(o){var s=ll.querySelector('[aria-selected="true"]');if(s)s.focus();}});
  ll.addEventListener("click",function(e){var b=e.target.closest("[data-lang]");if(b){apply(b.dataset.lang,true);closeLang();lb.focus();}});
  document.addEventListener("click",function(e){if(!e.target.closest("#lang"))closeLang();});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeLang();setNav(false);}});
  apply(pick(),false);
  var hdr=document.getElementById("hdr");function sc(){hdr.classList.toggle("solid",window.scrollY>24);}window.addEventListener("scroll",sc,{passive:true});sc();
  var bg=document.getElementById("burger"),nav=document.getElementById("nav");
  function setNav(o){nav.classList.toggle("open",o);hdr.classList.toggle("menu-open",o);bg.setAttribute("aria-expanded",o?"true":"false");}
  bg.addEventListener("click",function(){setNav(!nav.classList.contains("open"));});
  nav.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){setNav(false);});});
  var v=document.querySelector(".hero-video");if(v){var p=v.play();if(p&&p.catch)p.catch(function(){});}
  requestAnimationFrame(function(){doc.classList.add("ready");});
})();
