/* MI Trust CTA: theme preselection and privacy-safe GA4 events. */
(function(){
  'use strict';
  var topics={business:'経営・事業変革',sales:'営業・アカウント変革',leadership:'変革人材・リーダー育成',ai:'AI・業務変革'};
  var form=document.getElementById('contactForm'),select=document.getElementById('contactTopic');
  var key='mi_trust_cta_source_v1',memory=null;
  var page=location.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/';
  function known(t){return Object.prototype.hasOwnProperty.call(topics,t);}
  function topicKey(value){return Object.keys(topics).find(function(k){return topics[k]===value;})||'undecided';}
  function setTopic(t){if(select&&known(t))select.value=topics[t];}
  function event(name,params){try{if(typeof window.gtag==='function')window.gtag('event',name,Object.assign({transport_type:'beacon'},params));}catch(e){}}
  function save(v){memory=v;try{sessionStorage.setItem(key,JSON.stringify(v));}catch(e){}}
  function source(){try{return JSON.parse(sessionStorage.getItem(key)||'null')||memory;}catch(e){return memory;}}
  function clear(){memory=null;try{sessionStorage.removeItem(key);}catch(e){}}
  if(form){var query=new URLSearchParams(location.search);setTopic(query.get('topic'));}
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-cta-location]');if(!a)return;
    var t=a.dataset.ctaTopic||'general',position=a.dataset.ctaLocation;
    var data={cta_page:page,cta_location:position,cta_topic:t};
    save(data);event('cta_click',data);
    if(form&&known(t)&&!e.defaultPrevented&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      e.preventDefault();setTopic(t);
      if(location.hash!=='#contact'){location.hash='contact';}
      else{var contact=document.getElementById('contact');if(contact)contact.scrollIntoView({block:'start'});}
    }
  });
  window.MITrustCTA={recordLead:function(){
    var last=source()||{};
    event('generate_lead',{lead_type:'contact_form',cta_page:last.cta_page||page,cta_location:last.cta_location||'direct_form',cta_topic:last.cta_topic||'general',consultation_topic:select?topicKey(select.value):'undecided'});
    clear();
  }};
  var mobile=document.querySelector('[data-mi-mobile]');
  if(mobile){
    var targets=[document.getElementById('contact'),document.querySelector('.hero-cta a[data-cta-location="hero"]')].filter(Boolean);
    if(targets.length&&'IntersectionObserver' in window){
      var visible=new Set();
      var observer=new IntersectionObserver(function(items){items.forEach(function(item){if(item.isIntersecting)visible.add(item.target);else visible.delete(item.target);});mobile.hidden=visible.size>0;});
      targets.forEach(function(target){observer.observe(target);});
    }
  }
})();
