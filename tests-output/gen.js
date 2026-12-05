module.exports=function genWing(w,reduced){
  var out=[],seen={};
  function strip(h){return h.replace(/<div class="bar">[\s\S]*?<\/div>/,'').replace(/<script>window\.addEventListener\("load",function\(\)\{setTimeout\(function\(\)\{window\.print\(\)\},700\)\}\)<\/script>/,'').replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/,'')}
  function doc(sec,n,title,inner,land,rows){try{out.push({sec:sec,n:n,t:title,h:strip(fullDoc(title,(land?'<style>@page{size:A4 landscape}</style>':'')+inner)),land:!!land,rows:rows==null?-1:rows})}catch(e){out.push({sec:sec,n:n,err:e.message})}}
  var ph=function(){try{return wdat(w).parties}catch(e){return []}};
  var all=(w==='*');
  S.rw=w;S.hp='all';S.wing=all?'ho':w;S.rbq='';S.rbgs=1;S.rbcr='all';
  var types;try{types=rbTypes().map(function(x){return x[0]})}catch(e){out.push({sec:'RB',n:'rbTypes',err:e.message});types=[]}
  if(reduced)types=types.filter(function(t){return ['full','sales','inv','exp'].indexOf(t)>=0});
  var wi=all?null:w;
  types.forEach(function(m){
    var groups=[''];try{var g0=rbGroups(m);if(g0.length)groups=g0.map(function(x){return x[0]})}catch(e){}
    if(reduced&&m==='inv')groups=['now','sum'];
    var variants=[{}];
    if(m==='party'){variants=[];var wl=all?S.W.wings.map(function(x){return x.id}):[w];for(var i=0;i<wl.length&&variants.length<(all?2:2);i++){var ww=wl[i];if(ww==='lpg'){if(S.cfg.parties[0])variants.push({hps:{k:'P',w:'lpg',v:S.cfg.parties[0].id}})}else{var d=wdat(ww);if(d.parties[0])variants.push({hps:{k:'P',w:ww,v:d.parties[0].id}});else if((d.sups||[])[0])variants.push({hps:{k:'S',w:ww,v:d.sups[0].n}})}}
      if(!all&&w!=='lpg'){var dd=wdat(w);if((dd.sups||[])[0])variants.push({hps:{k:'S',w:w,v:dd.sups[0].n}})}
    }
    if(m==='cparty'){variants=[];if(!all){var cl=rbCreditList(w);if(cl[0])variants.push({hps:{k:'P',w:w,v:cl[0].id}})}}
    if(m==='product'){variants=[];var its=[];try{its=rbItems()}catch(e){}its.slice(0,all?3:2).forEach(function(n){variants.push({rbp:n})})}
    if(m==='prod'){variants=[{rbp:'',rbd:'tot'},{rbp:'',rbd:'day'}]}
    if(m==='other'){variants=[];try{rcReg();RC.forEach(function(gg){gg[1].forEach(function(x){if(rcOK(x[0]))variants.push({rbo:x[0]})})})}catch(e){out.push({sec:'RB',n:'RC list',err:e.message})}if(reduced)variants=variants.slice(0,3)}
    if(m==='bal')variants=[{rbcr:'credit'},{rbcr:'all'}];
    variants.forEach(function(v){groups.forEach(function(g){
      S.rbm=m;S.rbg=g;S.rbgs=1;S.rbq='';S.hps=null;S.rbp='';S.rbo='';S.rbcr='all';S.rbd='tot';Object.keys(v).forEach(function(k){S[k]=v[k]});
      var nm=(all?'ALL':w)+' · '+m+(g?'/'+g:'')+(v.rbp?' · '+v.rbp:'')+(v.rbo?' · '+v.rbo:'')+(v.rbcr&&m==='bal'?' · '+v.rbcr:'')+(v.hps?' · '+v.hps.k+':'+String(v.hps.v).slice(0,10):'');
      try{var d=rbData();if(!d){out.push({sec:'RB',n:nm,empty:1});return}
        doc('RB',nm,d.title,rcHtml(d),true,d.rows.length);
        // also make sure the on-screen card renders
        try{rbCard(all?undefined:w)}catch(e){out.push({sec:'RB',n:nm+' (screen)',err:e.message})}
      }catch(e){out.push({sec:'RB',n:nm,err:e.message})}
    })});
  });
  // search filter check
  try{S.rbm='exp';S.rbg='head';S.rbgs=0;S.rbq='sal';S.hps=null;var d2=rbData();out.push({sec:'CHK',n:'search exp',rows:d2?d2.rows.length:-1})}catch(e){out.push({sec:'CHK',n:'search exp',err:e.message})};S.rbq='';
  if(!reduced){
    // tabs
    var tabs=[];try{tabs=wingTabs().map(function(x){return x[0]}).filter(function(t){return ['launch','gotoho','gostock','settings','wset','activity','censet','update2'].indexOf(t)<0})}catch(e){out.push({sec:'TAB',n:'tabs',err:e.message})}
    if(!all){tabs.forEach(function(tb){try{S.wing=w;S.tab=tb;S.sub=null;Object.keys(PR).forEach(function(k){delete PR[k]});render();Object.keys(PR).forEach(function(k){if(seen[k])return;seen[k]=1;try{var r=PR[k]();if(r&&r.html)doc('TAB',w+' · tab '+tb+' · '+k,r.title,r.html,false,-1)}catch(e){out.push({sec:'TAB',n:w+' '+tb+' '+k,err:e.message})}})}catch(e){out.push({sec:'TAB',n:w+' '+tb,err:e.message})}})}
    // entries
    var shown={};
    if(w==='lpg'){S.txns.forEach(function(t){var k=t.kind;if(shown[k])return;shown[k]=1;try{doc('ENT','lpg · entry '+k,k,t.kind==='sale'?docInvoice(t):docTxn(t),false,-1)}catch(e){out.push({sec:'ENT',n:'lpg '+k,err:e.message})}})}
    else if(!all){S.ent.filter(function(t){return t.w===w}).forEach(function(t){var k=t.kind;if(shown[k])return;shown[k]=1;try{doc('ENT',w+' · entry '+k,k,eInvDoc(t),false,-1)}catch(e){out.push({sec:'ENT',n:w+' '+k,err:e.message})}})}
  }
  return out;
};
