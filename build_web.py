import sys,os
D='/home/claude/work/'
h=open(D+'ledger.html',encoding='utf8').read()
def rep(a,b):
    global h
    n=h.count(a)
    if n!=1:
        print('ANCHOR',n,a[:100]);sys.exit(1)
    h=h.replace(a,b)

ADAPTER=r'''
/* ===== Web version: Supabase backend (server-side login, polling sync) ===== */
var SB=window.SB_ON?(function(){
  var URL_=window.SB_URL||'https://pzsbvbweiejrjidbpcgx.supabase.co',KEY=window.SB_KEY||'sb_publishable_895hAAQq2fCse8WIKm5kSQ_JfkNc58c';
  var token=null,pend=0,pendQ=[],colls={},started=false,api={ready:false,hasAdmin:false,pendingName:'',err:''};
  try{token=localStorage.getItem('cl_tok')||null}catch(e){}
  function setTok(t){token=t;try{if(t)localStorage.setItem('cl_tok',t);else localStorage.removeItem('cl_tok')}catch(e){}}
  function idle(f){if(!pend)f();else pendQ.push(f)}
  function fin(){pend--;if(!pend){var q=pendQ;pendQ=[];q.forEach(function(f){f()})}}
  function rpc(fn,args){
    pend++;
    return fetch(URL_+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(args||{})}).then(function(r){
      return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}
        if(!r.ok){var m=(j&&j.message)||t||('HTTP '+r.status),er=new Error(m);er.code=(j&&j.code)||String(r.status);if(/not_signed_in/.test(m)&&token)expired();throw er}
        return j})}).then(function(v){fin();return v},function(e){fin();throw e});
  }
  function st(v){if(v===null||typeof v!=='object')return JSON.stringify(v);if(Array.isArray(v))return '['+v.map(st).join(',')+']';return '{'+Object.keys(v).sort().map(function(k){return JSON.stringify(k)+':'+st(v[k])}).join(',')+'}'}
  function wipe(){Object.keys(colls).forEach(function(k){var c=colls[k];c.map={};c.since=0;c.loaded=false});S.ent=[];S.txns=[];S.trash=[];S.audit=[]}
  function expired(){setTok(null);wipe();S.user=null;S.authDrawn='';S.loginErr='Your session ended. Please sign in again.';try{closeSheet()}catch(e){}render()}
  function Coll(c){this.c=c;this.map={};this.since=0;this.subs=[];this.loaded=false;this.busy=false}
  Coll.prototype.docs=function(){var m=this.map;return Object.keys(m).map(function(id){return {id:id,exists:true,data:function(){return JSON.parse(m[id].s)}}})};
  Coll.prototype.notify=function(){
    var me=this;me.subs.slice().forEach(function(s){try{me.fire(s)}catch(e){}});
  };
  Coll.prototype.fire=function(s){
    var me=this;
    if(s.all)s.cb({docs:me.docs()});
    else{var x=me.map[s.id];s.cb({id:s.id,exists:!!x,data:function(){return x?JSON.parse(x.s):undefined}})}
  };
  Coll.prototype.sub=function(s){
    var me=this;me.subs.push(s);start();
    if(!token){setTimeout(function(){if(s.err)s.err(new Error('not signed in'))},0)}
    else if(me.loaded)setTimeout(function(){me.fire(s)},0);
    else me.poll();
    return function(){me.subs=me.subs.filter(function(x){return x!==s})};
  };
  Coll.prototype.poll=function(){
    var me=this;if(!token||me.busy||!me.subs.length)return Promise.resolve();me.busy=true;var chg=false;
    function step(){return rpc('doc_changes',{p_token:token,p_coll:me.c,p_since:me.since,p_limit:5000}).then(function(r){
      (r.rows||[]).forEach(function(x){
        if(x.deleted){if(me.map[x.id]){delete me.map[x.id];chg=true}}
        else{var s=st(x.data),cur=me.map[x.id];if(!cur||cur.s!==s){me.map[x.id]={s:s};chg=true}}});
      if(r.max>me.since)me.since=r.max;
      if((r.rows||[]).length>=5000)return step();
    })}
    return step().then(function(){me.busy=false;var first=!me.loaded;me.loaded=true;if(chg||first)me.notify()},function(e){
      me.busy=false;if(!me.loaded)me.subs.forEach(function(s){if(s.err){try{s.err(e)}catch(x){}}});
    });
  };
  Coll.prototype.put=function(id,d){this.map[id]={s:st(d)}};
  function coll(c){return colls[c]||(colls[c]=new Coll(c))}
  function pollAll(){Object.keys(colls).forEach(function(k){colls[k].poll()})}
  function start(){
    if(started)return;started=true;
    setInterval(function(){if(!document.hidden&&token)pollAll()},5000);
    setInterval(function(){if(document.hidden||!token||!S.user)return;rpc('app_me',{p_token:token}).then(function(u){
      var s=st(u);if(s!==api.me){api.me=s;S.user=uref(u);S.authDrawn='';render()}},function(){})},30000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden&&token)pollAll()});
  }
  function D(c,id){return {
    set:function(d){return rpc('doc_set',{p_token:token,p_coll:c,p_id:id,p_data:d}).then(function(){coll(c).put(id,d);return coll(c).poll()})},
    setq:function(d){return rpc('doc_set',{p_token:token,p_coll:c,p_id:id,p_data:d}).then(function(){coll(c).put(id,d)})},
    delete:function(){return rpc('doc_delete',{p_token:token,p_coll:c,p_id:id}).then(function(){var k=coll(c);delete k.map[id];return k.poll()})},
    onSnapshot:function(cb,eb){return coll(c).sub({cb:cb,err:eb,id:id})}}}
  function top(c,n,cb,eb){
    var alive=true,t=null;
    function go(){if(!alive)return;
      if(token&&!document.hidden&&S.user&&(S.user.role==='admin'||S.user.role==='moderator'))rpc('doc_top',{p_token:token,p_coll:c,p_limit:n}).then(function(rows){cb({docs:rows.map(function(r){return {id:r.id,data:function(){return r.data}}})})},function(e){if(eb)eb(e)});
      t=setTimeout(go,10000)}
    go();return function(){alive=false;clearTimeout(t)};
  }
  var dbx={
    doc:function(path){var p=path.split('/');return D(p[0],p[1])},
    collection:function(c){return {
      doc:function(id){return D(c,id)},
      add:function(d){var id=uid()+uid();return rpc('doc_set',{p_token:token,p_coll:c,p_id:id,p_data:d}).then(function(){return {id:id}})},
      onSnapshot:function(cb,eb){return coll(c).sub({cb:cb,err:eb,all:true})},
      orderBy:function(f,dir){return {limit:function(n){return {onSnapshot:function(cb,eb){return top(c,n,cb,eb)}}}}}}}
  };
  function loadUsers(){return rpc('app_users',{p_token:token}).then(function(l){S.users=l;S.authDrawn='';render()},function(){})}
  function afterLogin(u){
    api.me=st(u);S.user=uref(u);S.authDrawn='';start();pollAll();
    if(u.role==='admin'||u.role==='moderator')loadUsers();
  }
  function boot(done){
    function go(){
      rpc('app_state',{}).then(function(s){
        api.ready=true;api.err='';api.hasAdmin=!!s.hasAdmin;api.pendingName=s.pendingName||'';S.users=s.users||[];
        if(!token)return;
        return rpc('app_me',{p_token:token}).then(function(u){afterLogin(u)},function(){setTok(null)});
      }).then(function(){done()},function(e){api.err=(e&&e.message)||'network';S.lag=true;S.authDrawn='';render();setTimeout(go,5000)});
    }
    go();
  }
  function loadState(){return rpc('app_state',{}).then(function(s){api.hasAdmin=!!s.hasAdmin;api.pendingName=s.pendingName||'';S.users=s.users||[]},function(){})}
  var MSG={main_admin_only:'Only the main admin can manage users and access.',wrong_password:'Wrong password. Try again.',off:'This account is turned off.',locked:'Too many wrong tries. Wait 5 minutes and try again.',bad_code:'That setup code is not correct.',already_setup:'An admin already exists. Refresh the page.',password_short:'Use at least 4 characters for the password.',name_taken:'Another user already has this name.',name_required:'Enter your name.',need_admin:'Keep at least one active admin.',admins_only:'Only an admin can do this.',bad_key:'That recovery key does not match.',cannot_delete_self:'You cannot delete your own account.'};
  function msg(e){var m=(e&&e.message)||'';return MSG[m]||(/Failed to fetch|NetworkError|network/i.test(m)?'Could not reach the server. Check your internet and try again.':m||'Something went wrong.')}
  api.db=dbx;api.boot=boot;api.msg=msg;
  api.refresh=pollAll;
  api.restoreUsers=function(list,pw){
    var made=0,chain=Promise.resolve();
    list.forEach(function(x){
      if(!x||!x.name)return;
      if((S.users||[]).some(function(u){return String(u.name).toLowerCase()===String(x.name).toLowerCase()}))return;
      chain=chain.then(function(){return rpc('app_user_save',{p_token:token,p:{name:x.name,role:x.role||'staff',on:x.on!==false,perm:x.perm||{},password:pw}}).then(function(){made++},function(){})});
    });
    return chain.then(function(){return loadUsers()}).then(function(){return made});
  };
  api.setupFields=function(){return (api.pendingName?'<div class="hint">Admin account: <b>'+esc(api.pendingName)+'</b></div>':'<label class="fld"><span>Your name</span><input id="su-n" autocomplete="off"></label>')+'<label class="fld"><span>Setup code (from the person who set this up)</span><input id="su-c" autocomplete="off" placeholder="XXXX-XXXX"></label>'};
  api.doSetup=function(){
    var e=$('#su-e'),n=($('#su-n')||{value:''}).value.trim(),c=$('#su-c').value,p=$('#su-p').value,p2=$('#su-p2').value;
    if(!api.pendingName&&!n){e.textContent='Enter your name.';return}
    if(!c.trim()){e.textContent='Enter the setup code.';return}
    if(p.length<4){e.textContent='Use at least 4 characters for the password.';return}
    if(p!==p2){e.textContent='The two passwords do not match.';return}
    rpc('app_setup',{p_code:c,p_name:api.pendingName||n,p_pw:p}).then(function(r){
      if(!r.ok){e.textContent=MSG[r.error]||'Could not create the account.';return}
      setTok(r.token);api.hasAdmin=true;afterLogin(r.user);S.tab='home';S.authDrawn='';logEvent('user','Main admin account created');render();showKey(r.user.name,r.key);
    },function(er){e.textContent=msg(er)});
  };
  api.doLogin=function(){
    var id=$('#li-u').value,pw=$('#li-p').value;S.loginUser=id;
    rpc('app_login',{p_uid:id,p_pw:pw}).then(function(r){
      if(!r.ok){S.loginErr=MSG[r.error]||'Could not sign in.';render();return}
      setTok(r.token);S.loginErr='';afterLogin(r.user);S.tab='home';S.sub=null;S.authDrawn='';logEvent('login','Signed in');render();window.scrollTo(0,0);
    },function(er){S.loginErr=msg(er);render()});
  };
  api.logout=function(){var t=token;setTok(null);wipe();idle(function(){rpc('app_logout',{p_token:t}).catch(function(){});loadState().then(function(){S.authDrawn='';render()})})};
  api.saveUser=function(p,n,id,pw,bad){
    rpc('app_user_save',{p_token:token,p:p}).then(function(r){
      loadUsers();if(S.user&&r.user&&S.user.id===r.user.id)S.user=uref(r.user);
      logEvent('user',(id?'Updated account ':'Created account ')+n+' ('+(p.role==='admin'?'admin':p.role==='moderator'?'moderator':'staff')+')'+(pw?' · password set':''));
      closeSheet();render();toast('Saved');if(r.key)showKey(r.user.name,r.key);
    },function(er){bad(msg(er))});
  };
  api.snapList=function(){return rpc('app_snap_list',{p_token:token})};
  api.snapDel=function(id){return rpc('app_snap_delete',{p_token:token,p_id:id})};
  api.snapPrev=function(id){return rpc('app_snap_preview',{p_token:token,p_id:id})};
  api.snapRestore=function(id){return rpc('app_snap_restore',{p_token:token,p_id:id})};
  api.snapNow=function(){return rpc('app_snap_now',{p_token:token})};
  api.saveRep=function(p){return rpc('app_user_save',{p_token:token,p:p}).then(function(r){return r})};
  api.reload=function(){return loadUsers()};
  api.delUser=function(id){
    var gone=S.users.filter(function(x){return x.id===id})[0];
    rpc('app_user_delete',{p_token:token,p_id:id}).then(function(){logEvent('user','Deleted account '+(gone?gone.name:''));loadUsers();closeSheet();render()},function(er){toast(msg(er))});
  };
  api.newKey=function(id){
    var u=S.users.filter(function(x){return x.id===id})[0];
    rpc('app_newkey',{p_token:token,p_id:id}).then(function(k){logEvent('user','New recovery key made for '+(u?u.name:''));loadUsers();showKey(u?u.name:'',k)},function(er){toast(msg(er))});
  };
  api.recover=function(){
    var id=$('#fg-u').value,k=$('#fg-k').value,p=$('#fg-p').value,p2=$('#fg-p2').value,e=$('#fg-e');
    if(p.length<4){e.textContent='Use at least 4 characters for the password.';return}
    if(p!==p2){e.textContent='The two passwords do not match.';return}
    rpc('app_recover',{p_uid:id,p_key:k,p_pw:p}).then(function(r){
      if(!r.ok){e.textContent=MSG[r.error]||'Could not reset the password.';return}
      var u=S.users.filter(function(x){return x.id===id})[0];
      S.loginUser=id;S.authDrawn='';render();showKey(u?u.name:'',r.key,'Your old key no longer works. Sign in with the new password.');
    },function(er){e.textContent=msg(er)});
  };
  return api;
})():null;
'''
rep("var db=null,F=null,cfgChain=Promise.resolve();",ADAPTER+"var db=null,F=null,cfgChain=Promise.resolve();")
rep("try{if(window.claude&&window.claude.use)db=await window.claude.use('db')}catch(e){db=null}","if(SB){db=SB.db}else{try{if(window.claude&&window.claude.use)db=await window.claude.use('db')}catch(e){db=null}}")
rep("try{var u=window.claude&&await window.claude.use('user');","try{var u=SB?null:window.claude&&await window.claude.use('user');")
rep("    if(S.users===null)return;\n    if(S.user){","    if(S.users===null||SB)return;\n    if(S.user){")
rep("""  db.doc('auth/users').onSnapshot(function(s){
    gotU=true;S.uerr=false;S.users=s.exists?(s.data().users||[]):[];sync();ready();S.authDrawn='';render();
  },function(){gotU=true;S.uerr=true;if(S.users===null)S.users=[];ready();S.authDrawn='';render()});""","""  if(SB){SB.boot(function(){gotU=true;ready();S.authDrawn='';render()})}else
  db.doc('auth/users').onSnapshot(function(s){
    gotU=true;S.uerr=false;S.users=s.exists?(s.data().users||[]):[];sync();ready();S.authDrawn='';render();
  },function(){gotU=true;S.uerr=true;if(S.users===null)S.users=[];ready();S.authDrawn='';render()});""")
rep("function authKey(){return S.users===null?'wait':S.users.length?'login':(S.uerr&&!S.mem)?'err':'setup'}","function authKey(){if(SB)return (S.users===null||!SB.ready)?'wait':SB.hasAdmin?'login':'setup';return S.users===null?'wait':S.users.length?'login':'setup'}")
rep("""+'<label class="fld"><span>Your name</span><input id="su-n" autocomplete="off"></label><label class="fld"><span>Password</span>""","""+(SB?SB.setupFields():'<label class="fld"><span>Your name</span><input id="su-n" autocomplete="off"></label>')+'<label class="fld"><span>Password</span>""")
rep("+((!S.mem&&!S.canAdmin)?'<div class=\"notice\">Only the artifact owner can create the first account. Open this page as the owner.</div>':'')","+((!S.mem&&!S.canAdmin&&!SB)?'<div class=\"notice\">Only the artifact owner can create the first account. Open this page as the owner.</div>':'')")
rep("function doSetup(){\n","function doSetup(){\n  if(SB)return SB.doSetup();\n")
rep("function doLogin(){\n","function doLogin(){\n  if(SB)return SB.doLogin();\n")
rep("function doLogout(){logEvent('logout','Signed out');","function doLogout(){logEvent('logout','Signed out');if(SB)SB.logout();")
rep("function doRecover(){\n","function doRecover(){\n  if(SB)return SB.recover();\n")
rep("  var old=clone(S.users),key=null;\n","  if(SB)return SB.saveUser({id:id||'',name:n,role:role,on:on,perm:pm,password:pw},n,id,pw,bad);\n  var old=clone(S.users),key=null;\n")
rep("function delUser(id){\n","function delUser(id){\n  if(SB)return SB.delUser(id);\n")
rep("function newUserKey(id){\n","function newUserKey(id){\n  if(SB)return SB.newKey(id);\n")
rep("S.mem?'not connected':S.isOwner?'Owner':S.canAdmin?'Editor':'Viewer')+'</b>'+((!S.mem&&!S.isOwner&&!S.canAdmin)?","SB?'Admin':S.mem?'not connected':S.isOwner?'Owner':S.canAdmin?'Editor':'Viewer')+'</b>'+((!S.mem&&!S.isOwner&&!S.canAdmin&&!SB)?")
rep("var admins=(S.users||[]).filter(function(u){return u.role==='admin'&&u.on!==false&&u.rkHash});","var admins=(S.users||[]).filter(function(u){return u.role==='admin'&&u.on!==false&&(u.rkHash||SB)});")
rep("""  try{var d=window.claude&&await window.claude.use('downloads');if(!d){toast('Downloads are not available here');return}
    await d.save({filename:name,data:data});toast('Saved')}""","""  try{var d=window.claude&&await window.claude.use('downloads');
    if(!d){var ty=/\\.pdf$/i.test(name)?'application/pdf':/\\.xlsx$/i.test(name)?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':/\\.csv$/i.test(name)?'text/csv;charset=utf-8':/\\.json$/i.test(name)?'application/json':'text/html;charset=utf-8',bl=new Blob([data],{type:ty}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);toast('Saved');return}
    await d.save({filename:name,data:data});toast('Saved')}""")
# S.canAdmin text hint in forgot
out='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><script>window.SB_ON=1</script></head><body>'+h+'</body></html>'
os.makedirs(D+'web',exist_ok=True)
open(D+'web/index.html','w',encoding='utf8').write(out)
# test build with eval hook
import re
ms=list(re.finditer(r'<script>(.*?)</script>',out,re.S));mm=max(ms,key=lambda x:len(x.group(1)));t=mm.group(1);k=t.rstrip().rfind('})();')
open(D+'web/index_t.html','w',encoding='utf8').write(out[:mm.start(1)]+t[:k]+"window.__E=function(s){return eval(s)};"+t[k:]+out[mm.end(1):])
print('built',len(out))
