/* A.M.H Drywall & Renovations — demo site */
(function(){
  'use strict';
  var d=document, html=d.documentElement;
  var $=function(s,c){return (c||d).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
  var RM=html.classList.contains('rm');
  var G=window.gsap, ST=window.ScrollTrigger;
  var FX=!!(G&&ST&&!RM);
  if(FX){G.registerPlugin(ST);html.classList.add('fx');}

  /* ---------- nav / menu / fab ---------- */
  var nav=$('#nav'), burger=$('.burger'), menu=$('#menu');
  function onScroll(){nav.classList.toggle('scrolled',window.scrollY>30);}
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  function setMenu(open){
    menu.classList.toggle('open',open);
    menu.setAttribute('aria-hidden',open?'false':'true');
    burger.setAttribute('aria-expanded',open?'true':'false');
    burger.setAttribute('aria-label',open?'Close menu':'Open menu');
    d.body.style.overflow=open?'hidden':'';
    if(open){var f=$('a',menu);f&&f.focus();}
  }
  burger.addEventListener('click',function(){setMenu(!menu.classList.contains('open'));});
  $$('a',menu).forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus();}});
  window.addEventListener('resize',function(){if(window.innerWidth>=1024&&menu.classList.contains('open'))setMenu(false);});
  var fab=$('#fab');
  if('IntersectionObserver' in window){
    var heroGone=false, quoteIn=false;
    var upd=function(){fab.classList.toggle('show',heroGone&&!quoteIn);};
    new IntersectionObserver(function(es){es.forEach(function(e){heroGone=!e.isIntersecting;});upd();}).observe($('#hero-ctas'));
    new IntersectionObserver(function(es){es.forEach(function(e){quoteIn=e.isIntersecting;});upd();}).observe($('#quote'));
  }

  /* ---------- tape measure band ---------- */
  var tapeIn=$('#tape-in');
  (function(){var h='';for(var i=1;i<=60;i++){h+='<span'+(i%12===0?' class="red"':'')+'><i>'+i+'</i></span>';}tapeIn.innerHTML=h;})();

  /* ---------- wall builder ---------- */
  var wall=$('#wall'), btns=$$('.stage-btns button'), fill=$('#stage-fill'), stamp=$('#stamp'), roller=$('#roller'), pclip=$('#pclip-r');
  var layers=[null,$('.s1',wall),$('.s2',wall),$('.s3',wall),$('.s4',wall)];
  var cur=4, master=null;
  function ui(k){
    btns.forEach(function(b){var on=+b.getAttribute('data-s')===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
    fill.style.transform='scaleX('+(k/4)+')';
    stamp.classList.toggle('on',k===4);
  }
  function show(k){ // instant
    for(var j=1;j<=4;j++){layers[j].style.opacity=j<=k?1:0;}
    if(FX){
      G.set($$('.fr-lines path',wall),{strokeDashoffset:0});
      G.set($$('.sheet,.screws circle,.mud circle,.tape,.fr,.pencil,.pencil-t',wall),{clearProps:'all'});
      pclip.setAttribute('width',600);G.set(roller,{opacity:0});
    }
    cur=k;ui(k);
  }
  function build(k){ // timeline that builds stage k on top of k-1
    var tl=G.timeline();
    var L=layers[k];
    tl.set(L,{opacity:1});
    if(k===1){
      var lines=$$('.fr-lines path',L);
      tl.set(lines,{strokeDasharray:1,strokeDashoffset:1}).set($('.fr',L),{opacity:0}).set(['.pencil','.pencil-t'],{opacity:0})
        .to(lines,{strokeDashoffset:0,duration:.8,stagger:.12,ease:'power2.inOut'})
        .to($('.fr',L),{opacity:1,duration:.45},'-=.35')
        .to(['.pencil','.pencil-t'],{opacity:1,duration:.3},'-=.2');
    }else if(k===2){
      tl.from($$('.sheet',L),{x:-60,opacity:0,duration:.45,stagger:.14,ease:'power3.out'})
        .from($$('.screws circle',L),{scale:0,transformOrigin:'50% 50%',duration:.2,stagger:.012},'-=.1');
    }else if(k===3){
      tl.from($('.tape-h',L),{scaleX:0,transformOrigin:'0% 50%',duration:.5,ease:'power2.inOut'})
        .from($('.tape-v',L),{scaleY:0,transformOrigin:'50% 0%',duration:.45,ease:'power2.inOut'},'-=.2')
        .from($$('.mud circle',L),{scale:0,transformOrigin:'50% 50%',duration:.22,stagger:.015,ease:'back.out(2)'},'-=.2');
    }else if(k===4){
      var o={w:0};
      tl.set(roller,{opacity:1,x:0,y:220}).add(function(){pclip.setAttribute('width',0);})
        .to(o,{w:600,duration:1.2,ease:'power1.inOut',onUpdate:function(){pclip.setAttribute('width',o.w);G.set(roller,{x:Math.min(o.w,575)});}})
        .to(roller,{opacity:0,duration:.25});
    }
    tl.call(function(){cur=k;ui(k);});
    return tl;
  }
  function goTo(k){
    if(master){master.kill();master=null;}
    if(!FX||k<=cur){show(k);return;}
    show(cur);
    master=G.timeline();
    for(var j=cur+1;j<=k;j++){master.add(build(j));}
  }
  var userPicked=false;
  btns.forEach(function(b){b.addEventListener('click',function(){userPicked=true;goTo(+b.getAttribute('data-s'));});});
  show(4);

  /* ---------- quote form ---------- */
  var form=$('#qform'), err=$('#ferr'), via='email';
  $$('button[type=submit]',form).forEach(function(b){b.addEventListener('click',function(){via=b.getAttribute('data-via');});});
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var f=form.elements, name=f.name.value.trim(), phone=f.phone.value.trim();
    if(!name||!phone){err.hidden=false;(name?f.phone:f.name).focus();return;}
    err.hidden=true;
    var body='Hi Tyrell, I would like a quote.\n\nName: '+name+'\nPhone: '+phone+'\nProject: '+f.job.value+(f.msg.value.trim()?'\n\nDetails: '+f.msg.value.trim():'');
    if(via==='sms')window.location.href='sms:+12263405180?&body='+encodeURIComponent(body);
    else window.location.href='mailto:tyrellahill2019@gmail.com?subject='+encodeURIComponent('Quote request: '+f.job.value)+'&body='+encodeURIComponent(body);
  });

  if(!FX)return;

  /* ---------- hero entrance + auto build ---------- */
  show(0);
  G.set('.hero .li',{yPercent:110});
  G.set(['.h-eyebrow','.h-lede','.h-ctas','.h-meta'],{opacity:0,y:18});
  G.set('#builder',{opacity:0,y:30});
  G.timeline({defaults:{ease:'power3.out'},delay:.1})
    .to('.h-eyebrow',{opacity:1,y:0,duration:.6})
    .to('.hero .li',{yPercent:0,duration:.9,stagger:.12},.15)
    .to(['.h-lede','.h-ctas','.h-meta'],{opacity:1,y:0,duration:.7,stagger:.1},.45)
    .to('#builder',{opacity:1,y:0,duration:.8},.3)
    .call(function(){if(cur===0)goTo(4);},null,.9);
  /* safety: never leave the wall unfinished if animation frames are throttled */
  setTimeout(function(){if(!userPicked&&cur!==4){if(master){master.kill();master=null;}show(4);G.set('#builder',{opacity:1,y:0});}},10000);

  /* tape measure slides as you scroll */
  G.to(tapeIn,{x:-480,ease:'none',scrollTrigger:{trigger:'.tape-band',start:'top bottom',end:'bottom top',scrub:true}});

  /* reveals */
  function batchIn(sel,y){
    $$(sel).forEach(function(el){
      G.set(el,{opacity:0,y:y==null?32:y});
      ST.create({trigger:el,start:'top 90%',once:true,onEnter:function(){
        var sib=el.parentNode?$$(sel,el.parentNode).indexOf(el):0;
        G.to(el,{opacity:1,y:0,duration:.8,ease:'power3.out',delay:Math.max(0,sib)%5*.08});
      }});
    });
  }
  batchIn('.sec .head');batchIn('.stages li');batchIn('.svc-col');batchIn('.svc-list li',14);
  batchIn('.about-body p');batchIn('.spec li',14);batchIn('.qform');
  $$('.towns li').forEach(function(el,i){
    G.set(el,{opacity:0,y:20,rotate:i%2?2:-2});
    ST.create({trigger:'.towns',start:'top 88%',once:true,onEnter:function(){G.to(el,{opacity:1,y:0,rotate:0,duration:.6,delay:i*.07,ease:'back.out(1.6)'});}});
  });
  window.addEventListener('load',function(){ST.refresh();});
})();
