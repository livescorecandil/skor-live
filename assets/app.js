(function(){
'use strict';
/* Score808 livescore app. Scores and match data only — no video or broadcast links are loaded or shown. */
var API='https://dapiab.aifvfjuf56juh.cfd';
var SITE_D='skor.score808.eu.org';
var LANG=1; /* English */
var $=function(id){return document.getElementById(id);};
var page=document.body.getAttribute('data-page')||'home';
var params=new URLSearchParams(location.search);
var state={date:'',tab:params.get('tab')||document.body.getAttribute('data-tab')||'all',query:params.get('q')||document.body.getAttribute('data-league-q')||'',chip:'',matches:[],byId:{},analysisCache:{},standingType:1,standingsData:null,loading:false};
var POPULAR=[['All Leagues',''],['Premier League','premier league'],['La Liga','la liga'],['Serie A','serie a'],['Bundesliga','bundesliga'],['Ligue 1','ligue 1'],['Indonesia','indonesia'],['Champions League','champions league']];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function initials(name){var p=String(name||'?').replace(/[^A-Za-z ]/g,'').split(/\s+/).filter(Boolean);return ((p[0]||'?')[0]+((p[1]||'')[0]||'')).toUpperCase();}
function logoUrl(u){if(!u)return '';var s=String(u);
  s=s.replace(/^https?:\/\/(zq\.win007\.com|zq\.titan007\.com)/,'https://cfcdn.aifvfjuf56juh.cfd/zqwin007');
  return s.replace(/^http:\/\//,'https://');}
function logoFallback(u){var m=String(u||'').match(/Image\/[^?#]+/);return m?'https://zq.titan007.com/'+m[0]:'';}
window.s8LogoError=function(img){var f=img.getAttribute('data-fallback');if(f&&img.src!==f){img.setAttribute('data-fallback','');img.referrerPolicy='no-referrer';img.src=f;}else img.remove();};
function logoHtml(url,name,cls){var u=logoUrl(url);return '<span class="s8-logo-img '+(cls||'')+'" aria-hidden="true">'+esc(initials(name))+(u?'<img alt="" width="54" height="54" loading="lazy" decoding="async" referrerpolicy="origin" data-fallback="'+esc(logoFallback(u))+'" src="'+esc(u)+'" onerror="s8LogoError(this)">':'')+'</span>';}
var FLAGS=[[/indonesia|liga 1/i,'id','Indonesia'],[/premier league|england|fa cup|efl/i,'gb-eng','England'],[/scotland|scottish/i,'gb-sct','Scotland'],[/wales|welsh/i,'gb-wls','Wales'],[/la liga|spain|spanish|copa del rey/i,'es','Spain'],[/serie a|italy|italian|coppa italia/i,'it','Italy'],[/bundesliga|germany|german/i,'de','Germany'],[/ligue 1|france|french/i,'fr','France'],[/netherlands|eredivisie|dutch/i,'nl','Netherlands'],[/portugal|primeira/i,'pt','Portugal'],[/champions league|europa league|conference league|uefa/i,'eu','Europe'],[/thailand|thai league/i,'th','Thailand'],[/vietnam/i,'vn','Vietnam'],[/malaysia/i,'my','Malaysia'],[/singapore/i,'sg','Singapore'],[/japan|j1|j2/i,'jp','Japan'],[/korea/i,'kr','Korea'],[/china|chinese/i,'cn','China'],[/australia|a-league/i,'au','Australia'],[/brazil|brasileir/i,'br','Brazil'],[/argentina/i,'ar','Argentina'],[/mexico|liga mx/i,'mx','Mexico'],[/usa|mls|united states/i,'us','USA'],[/turkey|turkish|super lig/i,'tr','Turkey'],[/belgium|belgian/i,'be','Belgium'],[/switzerland|swiss/i,'ch','Switzerland'],[/austria/i,'at','Austria'],[/denmark|danish/i,'dk','Denmark'],[/norway|norwegian/i,'no','Norway'],[/sweden|swedish/i,'se','Sweden'],[/poland|polish/i,'pl','Poland'],[/greece|greek/i,'gr','Greece'],[/croatia/i,'hr','Croatia'],[/czech/i,'cz','Czechia'],[/romania/i,'ro','Romania'],[/russia/i,'ru','Russia'],[/ukraine/i,'ua','Ukraine'],[/india/i,'in','India'],[/saudi/i,'sa','Saudi Arabia'],[/qatar/i,'qa','Qatar'],[/egypt/i,'eg','Egypt'],[/morocco/i,'ma','Morocco'],[/south africa/i,'za','South Africa'],[/cambodia/i,'kh','Cambodia'],[/myanmar/i,'mm','Myanmar'],[/philippines/i,'ph','Philippines'],[/hong kong/i,'hk','Hong Kong'],[/taiwan/i,'tw','Taiwan']];
function flagHtml(league){var n=String(league||'');for(var i=0;i<FLAGS.length;i++){if(FLAGS[i][0].test(n)){var c=FLAGS[i][1];return '<img class="s8-flag" src="https://flagcdn.com/w40/'+c+'.png" srcset="https://flagcdn.com/w80/'+c+'.png 2x" width="20" height="15" loading="lazy" decoding="async" alt="'+FLAGS[i][2]+' flag" onerror="this.outerHTML=\'<span class=&quot;s8-flag-code&quot;>'+c.toUpperCase()+'</span>\'">';}}return '';}
function localToday(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function tzOffset(){return -new Date().getTimezoneOffset()/60;}
function tzName(){try{var p=new Intl.DateTimeFormat('en',{timeZoneName:'short'}).formatToParts(new Date());for(var i=0;i<p.length;i++)if(p[i].type==='timeZoneName')return p[i].value;}catch(e){}return 'local time';}
function addDays(ymd,n){var p=ymd.split('-');var d=new Date(+p[0],+p[1]-1,+p[2]+n,12);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function fmtDateLabel(ymd){var p=ymd.split('-');return new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(+p[0],+p[1]-1,+p[2],12));}
function fmtTime(ms){return new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(ms));}
function fmtDay(ms){return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'}).format(new Date(ms));}
function isLive(m){return m.state===1||m.state===2||m.state===3;}
function liveMinute(m){var st=m.startTime_t||m.matchTime_t;if(!st)return '';var el=Math.floor((Date.now()-st)/60000)+1;if(el<1)el=1;
  if(m.state===1)return (el>45?'45+':el)+"'"; if(m.state===3){var m2=45+el;return (m2>90?'90+':m2)+"'";} return '';}
function statusLabel(m){
  if(m.state===1||m.state===3)return liveMinute(m)||'LIVE'; if(m.state===2)return 'HT';
  if(m.state===-1)return 'FT';
  if(m.state===-11||m.state===-12||m.state===-14)return 'Postponed';
  return fmtTime(m.matchTime_t);
}
function fetchTimeout(url,ms){var c=('AbortController' in window)?new AbortController():null;var t=c?setTimeout(function(){c.abort();},ms||20000):null;
  return fetch(url,c?{signal:c.signal}:{}).then(function(r){if(t)clearTimeout(t);if(!r.ok)throw new Error('HTTP '+r.status);return r;})
  .catch(function(e){if(t)clearTimeout(t);throw e;});}
function msgpackDecode(buf){
  var v=new DataView(buf),u=new Uint8Array(buf),i=0,td=new TextDecoder('utf-8');
  function rd(n){var b=u.subarray(i,i+n);i+=n;return b;}
  function str(n){return td.decode(rd(n));}
  function unpack(){
    var b=u[i++];
    if(b<=0x7f)return b;
    if(b>=0xe0)return b-256;
    if(b>=0x80&&b<=0x8f){var o={},n=b&0x0f;for(var k=0;k<n;k++){var key=unpack();o[key]=unpack();}return o;}
    if(b>=0x90&&b<=0x9f){var a=[],m=b&0x0f;for(var j=0;j<m;j++)a.push(unpack());return a;}
    if(b>=0xa0&&b<=0xbf)return str(b&0x1f);
    switch(b){
      case 0xc0:return null; case 0xc2:return false; case 0xc3:return true;
      case 0xc4:return rd(u[i++]); case 0xc5:{var n2=v.getUint16(i);i+=2;return rd(n2);}
      case 0xc6:{var n4=v.getUint32(i);i+=4;return rd(n4);}
      case 0xca:{var f=v.getFloat32(i);i+=4;return f;}
      case 0xcb:{var d=v.getFloat64(i);i+=8;return d;}
      case 0xcc:return u[i++];
      case 0xcd:{var x=v.getUint16(i);i+=2;return x;}
      case 0xce:{var y=v.getUint32(i);i+=4;return y;}
      case 0xcf:{var hi=v.getUint32(i),lo=v.getUint32(i+4);i+=8;return hi*4294967296+lo;}
      case 0xd0:{var s=v.getInt8(i);i+=1;return s;}
      case 0xd1:{var s2=v.getInt16(i);i+=2;return s2;}
      case 0xd2:{var s4=v.getInt32(i);i+=4;return s4;}
      case 0xd3:{var h2=v.getInt32(i),l2=v.getUint32(i+4);i+=8;return h2*4294967296+l2;}
      case 0xd9:return str(u[i++]);
      case 0xda:{var a2=v.getUint16(i);i+=2;return str(a2);}
      case 0xdb:{var a4=v.getUint32(i);i+=4;return str(a4);}
      case 0xdc:{var c2=v.getUint16(i);i+=2;var r2=[];for(var q=0;q<c2;q++)r2.push(unpack());return r2;}
      case 0xdd:{var c4=v.getUint32(i);i+=4;var r4=[];for(var w=0;w<c4;w++)r4.push(unpack());return r4;}
      case 0xde:{var e2=v.getUint16(i);i+=2;var o2={};for(var e=0;e<e2;e++){var kk=unpack();o2[kk]=unpack();}return o2;}
      case 0xdf:{var e4=v.getUint32(i);i+=4;var o4={};for(var g=0;g<e4;g++){var k4=unpack();o4[k4]=unpack();}return o4;}
    }
    if(b>=0xc7&&b<=0xc9){var en=b===0xc7?u[i++]:b===0xc8?(i+=2,v.getUint16(i-2)):(i+=4,v.getUint32(i-4));i++;return rd(en);}
    if(b>=0xd4&&b<=0xd8){var fn=[1,2,4,8,16][b-0xd4];i++;return rd(fn);}
    throw new Error('Unknown data format: '+b);
  }
  return unpack();
}
function schedulesUrl(date){return API+'/api/score/schedules?date='+date+'&lang='+LANG+'&timezone='+tzOffset();}
function loadSchedules(silent){
  if(!$('s8Matches')||state.loading)return Promise.resolve();
  state.loading=true;
  if(!silent)$('s8Matches').innerHTML='<div class="s8-skel"></div><div class="s8-skel"></div><div class="s8-skel"></div>';
  return fetchTimeout(schedulesUrl(state.date)+'&_t='+Date.now()).then(function(r){return r.arrayBuffer();}).then(function(buf){
    var data=msgpackDecode(buf);
    state.matches=(data&&data.matchList)||[];
    state.byId={};state.matches.forEach(function(m){state.byId[m.matchId]=m;});
    renderAll();
    $('s8Updated').textContent='Last updated '+fmtTime(Date.now())+' '+tzName()+' • '+state.matches.length+' matches • times shown in your local time zone';
    if(state.date===localToday())loadFeatured();
    buildLeagueOptions();
  }).catch(function(){
    if(!silent)$('s8Matches').innerHTML='<div class="s8-error">Match data could not be loaded. Check your connection and try again.<br><br><button class="s8-btn" onclick="window.s8Reload()" type="button">Try Again</button></div>';
    var u=$('s8Updated');if(u)u.textContent='Could not refresh data; showing the last loaded matches if available.';
  }).then(function(){state.loading=false;});
}
window.s8Reload=function(){loadSchedules(false);};

/* Structured data: one ItemList (Carousel) per listing page, one SportsEvent per match page.
   No offers/aggregateRating: Score808 sells no tickets and has no reviews, so those
   optional fields stay empty rather than invented (non-critical Rich Results warnings). */
function sportsEventLd(m,url,desc){
  var venue=m.location||(m.homeName+' home ground');
  var postponed=(m.state===-11||m.state===-12||m.state===-14);
  return {'@type':'SportsEvent','@id':url+'#sportsevent',name:m.homeName+' vs '+m.awayName,sport:'Football',
    description:desc||(m.homeName+' vs '+m.awayName+(m.leagueEn?' ('+m.leagueEn+')':'')+' live score, kick-off time, fixtures and result on Score808. Scores and match data only, no video.'),
    image:'https://www.score808.eu.org/assets/og-score808.png',
    startDate:new Date(m.matchTime_t).toISOString(),
    endDate:new Date(m.matchTime_t+2*60*60*1000).toISOString(),
    eventStatus:postponed?'https://schema.org/EventPostponed':'https://schema.org/EventScheduled',
    eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',
    inLanguage:'en',url:url,
    location:{'@type':'Place',name:venue,address:venue},
    homeTeam:{'@type':'SportsTeam',name:m.homeName},awayTeam:{'@type':'SportsTeam',name:m.awayName},
    performer:[{'@type':'SportsTeam',name:m.homeName},{'@type':'SportsTeam',name:m.awayName}],
    organizer:m.leagueEn?{'@type':'Organization',name:m.leagueEn,
      url:'https://skor.score808.eu.org/fixtures/?q='+encodeURIComponent(m.leagueEn)}
      :{'@type':'Organization','@id':'https://skor.score808.eu.org/#organization',name:'Score808',url:'https://skor.score808.eu.org/'}};
}
function setEventsLd(id,name,list){
  var old=document.getElementById(id);if(old)old.remove();
  var items=(list||[]).filter(function(m){return m&&m.homeName&&m.awayName&&m.matchTime_t;}).slice(0,10);
  if(!items.length)return;
  var ld=document.createElement('script');ld.type='application/ld+json';ld.id=id;
  ld.textContent=JSON.stringify({'@context':'https://schema.org','@type':'ItemList',
    '@id':location.origin+location.pathname+'#itemlist',name:name,
    itemListOrder:'https://schema.org/ItemListOrderAscending',numberOfItems:items.length,
    itemListElement:items.map(function(m,i){return {'@type':'ListItem',position:i+1,
      item:sportsEventLd(m,'https://skor.score808.eu.org/match/?id='+m.matchId)};})});
  document.head.appendChild(ld);
}
function loadFeatured(){
  var wrap=$('s8FeaturedWrap');if(!wrap)return;
  fetchTimeout(API+'/api/merge/schedules?d='+SITE_D+'&lang='+LANG+'&_t='+Date.now())
  .then(function(r){return r.json();}).then(function(data){
    var list=((data&&data.matchList)||[]).filter(function(m){return m.homeId&&m.awayId;}).slice(0,12);
    if(!list.length){$('s8Featured').innerHTML='<div class="s8-empty" style="flex:1">No featured matches right now.</div>';return;}
    list.forEach(function(m){if(!state.byId[m.matchId])state.byId[m.matchId]=m;});
    $('s8Featured').innerHTML=list.map(function(m){
      var sc=m.state===0?fmtTime(m.matchTime_t):(m.homeScore+' - '+m.awayScore);
      return '<a class="s8-featured-card" href="'+matchUrl(m)+'"><div class="lg">'+esc(m.leagueEn)+'</div>'
        +'<div class="row">'+logoHtml(m.homeLogoUrl,m.homeName)+'<span>'+esc(m.homeName)+'</span></div>'
        +'<div class="row">'+logoHtml(m.awayLogoUrl,m.awayName)+'<span>'+esc(m.awayName)+'</span><span class="score">'+esc(sc)+'</span></div>'
        +'<div class="s8-status '+(isLive(m)?'live':'')+'" style="text-align:left;margin-top:8px">'+esc(statusLabel(m))+'</div></a>';
    }).join('');
    wrap.style.display='';
    if(document.body.getAttribute('data-page')==='home'){
      setEventsLd('s8HomeEventsLd',"Today's featured football matches on Score808",list);
    }
  }).catch(function(){var f=$('s8Featured');if(f)f.innerHTML='<div class="s8-empty" style="flex:1">Featured matches could not be loaded.</div>';});
}
function filtered(){
  return state.matches.filter(function(m){
    if(state.tab==='live'&&!isLive(m))return false;
    if(state.tab==='schedule'&&m.state!==0)return false;
    if(state.tab==='result'&&m.state!==-1)return false;
    if(state.chip&&String(m.leagueEn||'').toLowerCase().indexOf(state.chip)<0)return false;
    if(state.query){var q=state.query.toLowerCase();
      var hay=(m.homeName+' '+m.awayName+' '+m.leagueEn).toLowerCase();
      if(hay.indexOf(q)<0)return false;}
    return true;
  }).sort(function(a,b){return a.matchTime_t-b.matchTime_t;});
}
function slugify(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'match';}
function matchUrl(m){return '/match/?id='+m.matchId+'&'+slugify(m.homeName)+'-vs-'+slugify(m.awayName);}
function cardMarks(y,r){var h='';for(var i=0;i<Math.min(y||0,3);i++)h+='<span class="s8-cardmark y" title="Yellow card"></span>';
  for(var j=0;j<Math.min(r||0,2);j++)h+='<span class="s8-cardmark r" title="Red card"></span>';return h;}
function matchRow(m){
  var showScore=m.state!==0;
  var hw=showScore&&m.homeScore>m.awayScore,aw=showScore&&m.awayScore>m.homeScore;
  return '<a class="s8-match" href="'+matchUrl(m)+'" aria-label="'+esc(m.homeName)+' versus '+esc(m.awayName)+', match details">'
    +'<span class="s8-status '+(isLive(m)?'live':m.state===-1?'ft':'')+'">'+(isLive(m)?'<span class="s8-live-dot" style="vertical-align:middle;margin-right:4px"></span>':'')+esc(statusLabel(m))+'</span>'
    +'<span class="s8-teams">'
    +'<span class="s8-team '+(hw?'winner':aw?'loser':'')+'">'+logoHtml(m.homeLogoUrl,m.homeName)+'<span class="nm">'+esc(m.homeName)+'</span>'+cardMarks(m.homeYellow,m.homeRed)+'</span>'
    +'<span class="s8-team '+(aw?'winner':hw?'loser':'')+'">'+logoHtml(m.awayLogoUrl,m.awayName)+'<span class="nm">'+esc(m.awayName)+'</span>'+cardMarks(m.awayYellow,m.awayRed)+'</span>'
    +'</span>'
    +'<span class="s8-scores">'+(showScore?('<span class="'+(hw?'':'dim')+'">'+m.homeScore+'</span><br><span class="'+(aw?'':'dim')+'">'+m.awayScore+'</span>'):'<span class="dim">vs</span>')+'</span>'
    +'</a>';
}
function popularRank(name){var n=String(name||'').toLowerCase();
  for(var i=1;i<POPULAR.length;i++)if(n.indexOf(POPULAR[i][1])>=0)return i;return 99;}
function renderAll(){
  var live=state.matches.filter(isLive).length;
  if($('s8LiveCount'))$('s8LiveCount').textContent='LIVE '+live;
  var list=filtered(),box=$('s8Matches');if(!box)return;
  if(page==='live-scores'||page==='fixtures'||page==='results'||page==='league'){
    var ldName=page==='live-scores'?'Live football matches on Score808':page==='fixtures'?'Upcoming football fixtures on Score808':page==='results'?'Football results on Score808':((document.body.getAttribute('data-league-q')||'League')+' matches on Score808');
    setEventsLd('s8EventsLd',ldName,list);
  }
  if(!list.length){box.innerHTML='<div class="s8-empty">No matches match this filter on '+esc(fmtDateLabel(state.date))+'. Try another date or filter.</div>';return;}
  var groups={},order=[];
  list.forEach(function(m){var k=m.leagueId+'|'+m.leagueEn;
    if(!groups[k]){groups[k]={name:m.leagueEn,logo:m.leagueLogo,items:[]};order.push(k);}
    groups[k].items.push(m);});
  order.sort(function(a,b){return popularRank(groups[a].name)-popularRank(groups[b].name)||groups[a].items[0].matchTime_t-groups[b].items[0].matchTime_t;});
  box.innerHTML=order.map(function(k){var g=groups[k];
    return '<section class="s8-league"><div class="s8-league-head">'+flagHtml(g.name)+logoHtml(g.logo,g.name,'league')
      +'<h3>'+esc(g.name)+'</h3><span class="count">'+g.items.length+(g.items.length===1?' match':' matches')+'</span></div>'
      +g.items.map(matchRow).join('')+'</section>';}).join('');
}
function buildLeagueOptions(){
  var sel=$('s8LeagueSelect');if(!sel)return;
  var seen={},opts=[];
  state.matches.forEach(function(m){if(!seen[m.leagueId]){seen[m.leagueId]=1;opts.push({id:m.leagueId,name:m.leagueEn,matchId:m.matchId});}});
  opts.sort(function(a,b){return popularRank(a.name)-popularRank(b.name)||a.name.localeCompare(b.name);});
  var prev=sel.value;
  sel.innerHTML=opts.map(function(o){return '<option value="'+o.matchId+'|'+o.id+'">'+esc(o.name)+'</option>';}).join('')
    ||'<option value="">No leagues on this date</option>';
  if(prev&&opts.some(function(o){return (o.matchId+'|'+o.id)===prev;}))sel.value=prev;
  else if(state.query){var q=state.query.toLowerCase();
    var hit=opts.filter(function(o){return o.name.toLowerCase().indexOf(q)>=0;})[0];
    if(hit)sel.value=hit.matchId+'|'+hit.id;}
  if(sel.value){var p=sel.value.split('|');loadStandings(p[0],p[1]);}
  else $('s8StandingsBody').innerHTML='<div class="s8-empty">Standings are not available for this date.</div>';
}
function fetchAnalysis(matchId){
  if(state.analysisCache[matchId])return Promise.resolve(state.analysisCache[matchId]);
  return fetchTimeout(API+'/api/score/analysis?lang='+LANG+'&matchId='+matchId)
    .then(function(r){return r.json();})
    .then(function(d){state.analysisCache[matchId]=d;return d;});
}
function validRows(rows){
  return rows.every(function(r){
    return r.totalCount===r.winCount+r.drawCount+r.loseCount
      && r.goalDifference===r.getScore-r.loseScore
      && r.integral<=3*r.winCount+r.drawCount && r.integral>=0;
  });
}
function standingsTable(analysis,type,highlight){
  var rows=(analysis.leagueStandings||[]).filter(function(r){return r.typeId===type;});
  if(!rows.length&&type!==1)rows=(analysis.leagueStandings||[]).filter(function(r){return r.typeId===1;});
  if(!rows.length)return '<div class="s8-empty">Standings for this league are not available yet.</div>';
  if(!validRows(rows))return '<div class="s8-empty">Standings are being verified and are temporarily hidden.</div>';
  var ranks={};var dup=rows.some(function(r){if(ranks[r.rank])return true;ranks[r.rank]=1;return false;});
  rows=rows.slice().sort(function(a,b){
    if(!dup)return a.rank-b.rank;
    return b.integral-a.integral||b.goalDifference-a.goalDifference||b.getScore-a.getScore;});
  var teams={};(analysis.teams||[]).forEach(function(t){teams[t.id]=t;});
  var html='<div class="s8-table-scroll"><table class="s8-table"><thead><tr>'
    +'<th scope="col">#</th><th scope="col" style="text-align:left">Team</th><th scope="col">P</th><th scope="col">W</th><th scope="col">D</th><th scope="col">L</th><th scope="col">Goals</th><th scope="col">GD</th><th scope="col">Pts</th></tr></thead><tbody>';
  rows.forEach(function(r,i){var t=teams[r.teamId]||{};
    var zone=i<4?'zone-top':(i>=rows.length-3&&rows.length>6?'zone-bottom':'');
    var hl=highlight&&highlight.indexOf(String(r.teamId))>=0?' style="background:rgba(232,121,249,.14)"':'';
    html+='<tr class="'+zone+'"'+hl+'><td>'+(dup?(i+1):r.rank)+'</td>'
      +'<td class="team"><span style="display:inline-flex;align-items:center;gap:8px">'+logoHtml(t.logo,t.name||r.teamId)+esc(t.name||('Team '+r.teamId))+'</span></td>'
      +'<td>'+r.totalCount+'</td><td>'+r.winCount+'</td><td>'+r.drawCount+'</td><td>'+r.loseCount+'</td>'
      +'<td>'+r.getScore+'-'+r.loseScore+'</td><td>'+(r.goalDifference>0?'+':'')+r.goalDifference+'</td>'
      +'<td class="pts">'+r.integral+'</td></tr>';});
  return html+'</tbody></table></div>';
}
var mergedCache={};
function fetchMergedStandings(leagueId,seedMatchId){
  var key=leagueId+'|'+state.date;
  if(mergedCache[key])return Promise.resolve(mergedCache[key]);
  var days=[];for(var d=-3;d<=7;d++)days.push(addDays(state.date,d));
  var schedP=Promise.all(days.map(function(day){
    return fetchTimeout(schedulesUrl(day))
      .then(function(r){return r.arrayBuffer();})
      .then(function(b){return (msgpackDecode(b)||{}).matchList||[];})
      .catch(function(){return [];});
  }));
  return schedP.then(function(all){
    var seen={},cands=[];
    all.forEach(function(list){list.forEach(function(m){
      if(String(m.leagueId)===String(leagueId)&&!seen[m.matchId]){seen[m.matchId]=1;cands.push(m);}});});
    if(seedMatchId&&!seen[seedMatchId])cands.unshift({matchId:+seedMatchId,homeId:'',awayId:''});
    var covered={},picked=[];
    cands.sort(function(a,b){return a.matchTime_t-b.matchTime_t;});
    var progress=true;
    while(picked.length<14&&progress){progress=false;
      for(var i=0;i<cands.length;i++){var m=cands[i];
        if(m._picked)continue;
        if(!covered[m.homeId]||!covered[m.awayId]){
          m._picked=1;picked.push(m);covered[m.homeId]=1;covered[m.awayId]=1;progress=true;
          if(picked.length>=14)break;}}}
    if(!picked.length&&seedMatchId)picked=[{matchId:+seedMatchId}];
    return Promise.all(picked.map(function(m){
      return fetchAnalysis(m.matchId).catch(function(){return null;});}));
  }).then(function(list){
    var rows={},teams={},season='';
    list.forEach(function(a){if(!a)return;
      (a.teams||[]).forEach(function(t){teams[t.id]=t;});
      (a.leagueStandings||[]).forEach(function(r){
        rows[r.typeId+'|'+r.teamId]=r;if(r.season)season=r.season;});});
    var merged={leagueStandings:Object.keys(rows).map(function(k){return rows[k];}),
      teams:Object.keys(teams).map(function(k){return teams[k];}),season:season};
    mergedCache[key]=merged;return merged;
  });
}
function loadStandings(matchId,leagueId){
  var body=$('s8StandingsBody');if(!body)return;
  body.innerHTML='<div class="s8-skel"></div>';
  fetchMergedStandings(leagueId,matchId).then(function(a){
    state.standingsData=a;
    body.innerHTML=standingsTable(a,state.standingType,null);
    var total=a.leagueStandings.filter(function(r){return r.typeId===1;});
    var maxRank=total.reduce(function(x,r){return Math.max(x,r.rank||0);},0);
    var note=(a.season?('Season '+a.season+' • '):'')+'P=played, W=won, D=drawn, L=lost, GD=goal difference';
    if(maxRank>total.length)note+=' • Showing '+total.length+' teams from the nearest fixtures in this league';
    $('s8Season').textContent=note;
  }).catch(function(){body.innerHTML='<div class="s8-error">Standings could not be loaded. <button class="s8-btn" onclick="window.s8Reload()" type="button">Try Again</button></div>';});
}
function h2hRows(list,analysis){
  if(!list||!list.length)return '';
  var teams={};(analysis.teams||[]).forEach(function(t){teams[t.id]=t;});
  return list.slice(0,6).map(function(r){
    var h=teams[r.homeId]||{},a=teams[r.awayId]||{};
    return '<div class="s8-h2h-row"><span>'+esc(h.name||r.homeId)+'<br><small style="color:var(--muted)">'+fmtDay(r.matchTime_t)+'</small></span>'
      +'<span class="s">'+r.homeScore+' - '+r.awayScore+'</span><span class="r">'+esc(a.name||r.awayId)+'</span></div>';
  }).join('');
}
function eventBadge(kind){
  if(kind===1)return '<span class="s8-badge goal">GOAL</span>';
  if(kind===3)return '<span class="s8-badge yellow">YELLOW</span>';
  if(kind===9)return '<span class="s8-badge red">RED</span>';
  if(kind===11)return '<span class="s8-badge sub">SUB</span>';
  return '<span class="s8-badge sub">EVENT</span>';
}
function statsHtml(technic){
  if(!technic||typeof technic!=='string')return '';
  var labels={'14':'Possession','6':'Corners','3':'Total shots','4':'Shots on target','11':'Fouls','8':'Offsides','13':'Yellow cards','9':'Red cards'};
  var out='';
  technic.split(';').forEach(function(part){var p=part.split(',');if(p.length<3||!labels[p[0]])return;
    var h=parseFloat(p[1]),a=parseFloat(p[2]),pct=(h+a)>0?Math.round(h/(h+a)*100):50;
    out+='<div class="s8-stat"><div class="lbl"><b>'+esc(p[1])+'</b><span>'+labels[p[0]]+'</span><b>'+esc(p[2])+'</b></div>'
      +'<div class="s8-bar"><i style="width:'+pct+'%"></i></div></div>';});
  return out?'<h3>Match Statistics</h3>'+out:'';
}
function lineupHtml(lineup){
  if(!lineup)return '';
  function names(x,acc){acc=acc||[];
    if(Array.isArray(x))x.forEach(function(v){names(v,acc);});
    else if(x&&typeof x==='object'){var n=x.nameEn||x.name||x.playerName;
      if(n&&typeof n==='string')acc.push(n);else Object.keys(x).forEach(function(k){names(x[k],acc);});}
    return acc;}
  var home=[],away=[];
  if(lineup.home||lineup.away){home=names(lineup.home);away=names(lineup.away);}
  else{var all=names(lineup);home=all.slice(0,Math.ceil(all.length/2));away=all.slice(Math.ceil(all.length/2));}
  if(!home.length&&!away.length)return '';
  function ul(list){return '<ul>'+list.slice(0,18).map(function(n){return '<li>'+esc(n)+'</li>';}).join('')+'</ul>';}
  return '<h3>Lineups</h3><div class="s8-lineup"><div>'+ul(home)+'</div><div>'+ul(away)+'</div></div>';
}
function setMeta(name,content,isProperty){
  var sel=isProperty?('meta[property="'+name+'"]'):('meta[name="'+name+'"]');
  var el=document.querySelector(sel);
  if(!el){el=document.createElement('meta');el.setAttribute(isProperty?'property':'name',name);document.head.appendChild(el);}
  el.setAttribute('content',content);
}
function renderMatchPage(){
  var box=$('s8MatchDetail');if(!box)return;
  var id=params.get('id');
  if(!id){box.innerHTML='<div class="s8-empty">Choose a match from the <a href="/live-scores/">live scores</a>, <a href="/fixtures/">fixtures</a> or <a href="/results/">results</a> pages to see its details here.</div>';return;}
  box.innerHTML='<div class="s8-skel"></div><div class="s8-skel"></div>';
  var detailP=fetchTimeout(API+'/api/ftb/detail?d='+SITE_D+'&id='+encodeURIComponent(id)+'&lang='+LANG)
    .then(function(r){return r.json();}).catch(function(){return null;});
  var analysisP=fetchAnalysis(id).catch(function(){return null;});
  Promise.all([detailP,analysisP]).then(function(res){
    var detail=res[0],analysis=res[1];
    var dm=detail&&detail.match;
    if(!dm){box.innerHTML='<div class="s8-error">This match could not be loaded. It may have been removed, or the connection failed.<br><br><a class="s8-btn" href="/live-scores/">Back to Live Scores</a></div>';return;}
    state.date=localToday();
    var title=dm.homeName+' vs '+dm.awayName+' Live Score, Fixtures & Result';
    var desc=dm.homeName+' vs '+dm.awayName+' ('+dm.leagueEn+') on Score808: live score, kick-off time in your time zone, goals, cards, statistics, lineups, head to head and league standings.';
    document.title=title+' – Score808';
    setMeta('description',desc);setMeta('og:title',title+' – Score808',true);
    setMeta('og:description',desc,true);setMeta('twitter:title',title+' – Score808');setMeta('twitter:description',desc);
    var canon='https://skor.score808.eu.org/match/?id='+dm.matchId;
    var link=document.querySelector('link[rel="canonical"]');if(link)link.setAttribute('href',canon);
    setMeta('og:url',canon,true);
    var oldLd=document.getElementById('s8MatchEventLd');if(oldLd)oldLd.remove();
    var ld=document.createElement('script');ld.type='application/ld+json';ld.id='s8MatchEventLd';
    ld.textContent=JSON.stringify(Object.assign({'@context':'https://schema.org'},sportsEventLd(dm,canon,desc)));
    document.head.appendChild(ld);
    var score=dm.state===0?'vs':(dm.homeScore+' - '+dm.awayScore);
    var meta=fmtDay(dm.matchTime_t)+' • '+fmtTime(dm.matchTime_t)+' '+tzName()+' • '+statusLabel(dm);
    if(dm.location)meta+='<br>Venue: '+esc(dm.location);
    if(dm.weather)meta+=' • Weather: '+esc(dm.weather);
    var leagueQ=encodeURIComponent(dm.leagueEn||'');
    var html='<nav class="s8-breadcrumb" aria-label="Breadcrumb"><a href="/">Score808</a> &rsaquo; <a href="/fixtures/?q='+leagueQ+'">'+esc(dm.leagueEn)+'</a> &rsaquo; <span>'+esc(dm.homeName)+' vs '+esc(dm.awayName)+'</span></nav>'
      +'<section class="s8-match-hero"><div class="s8-detail-league">'+esc(dm.leagueEn)+'</div>'
      +'<h1>'+esc(dm.homeName)+' vs '+esc(dm.awayName)+'</h1>'
      +'<div class="s8-detail-score">'
      +'<div>'+logoHtml(dm.homeLogoUrl,dm.homeName,'big')+'<div class="tname">'+esc(dm.homeName)+'</div></div>'
      +'<div class="big-score">'+esc(score)+'</div>'
      +'<div>'+logoHtml(dm.awayLogoUrl,dm.awayName,'big')+'<div class="tname">'+esc(dm.awayName)+'</div></div>'
      +'</div><div class="s8-detail-meta">'+meta+'</div>'
      +'<div class="s8-match-links"><a href="/live-scores/?q='+leagueQ+'">Live Scores</a><a href="/fixtures/?q='+leagueQ+'">Fixtures</a><a href="/results/?q='+leagueQ+'">Results</a><a href="/standings/?q='+leagueQ+'">Standings</a></div>'
      +'<div class="s8-cta-row"><a class="s8-cta s8-cta-wa" href="https://www.whatsapp.com/channel/0029VbC7N00EQIaqwkJiAv0Y" target="_blank" rel="noopener">Join WhatsApp Channel</a>'
      +'<a class="s8-cta s8-cta-yt" href="https://www.youtube.com/channel/UC9ys_plQC5pZYPDDQJgYRDg?sub_confirmation=1" target="_blank" rel="noopener">Subscribe on YouTube</a></div>'
      +'</section><div class="s8-detail-grid"><div class="s8-detail">';
    var main='';
    if(detail&&detail.event&&detail.event.length){
      main+='<section class="s8-panel"><h2>Match Events</h2>'+detail.event.slice().sort(function(a,b){return (+a.time)-(+b.time);}).map(function(e){
        return '<div class="s8-event"><span class="min">'+esc(e.time)+"'"+(e.overtime&&e.overtime!=='0'?('+'+esc(e.overtime)):'')+'</span>'
          +'<span>'+eventBadge(e.kind)+esc(e.nameEn||'')+'</span>'
          +'<span class="side">'+esc(e.isHome?dm.homeName:dm.awayName)+'</span></div>';}).join('')+'</section>';
    }
    if(detail){
      var st=statsHtml(detail.technicCount);if(st)main+='<section class="s8-panel">'+st.replace('<h3>','<h2>').replace('</h3>','</h2>')+'</section>';
      var lu=lineupHtml(detail.lineup);if(lu)main+='<section class="s8-panel">'+lu.replace('<h3>','<h2>').replace('</h3>','</h2>')+'</section>';
    }
    if(analysis){
      var h2h=h2hRows(analysis.headToHead,analysis);
      if(h2h)main+='<section class="s8-panel"><h2>Head to Head</h2>'+h2h+'</section>';
      var hl=h2hRows(analysis.homeLastMatches,analysis);
      if(hl)main+='<section class="s8-panel"><h2>Recent Matches: '+esc(dm.homeName)+'</h2>'+hl+'</section>';
      var al=h2hRows(analysis.awayLastMatches,analysis);
      if(al)main+='<section class="s8-panel"><h2>Recent Matches: '+esc(dm.awayName)+'</h2>'+al+'</section>';
    }
    if(!main)main='<section class="s8-panel"><h2>Match Preview</h2><p>'+esc(dm.homeName)+' face '+esc(dm.awayName)+' in the '+esc(dm.leagueEn)+'. Kick-off is '+esc(fmtDay(dm.matchTime_t))+' at '+esc(fmtTime(dm.matchTime_t))+' '+esc(tzName())+'. Live score, goals, cards and statistics will appear on this page once the match is under way.</p></section>';
    html+=main+'</div><aside>';
    if(analysis&&analysis.leagueStandings&&analysis.leagueStandings.length)
      html+='<section class="s8-panel"><h2>'+esc(dm.leagueEn)+' Standings</h2><div id="s8DetailStandings">'
        +standingsTable(analysis,1,[String(dm.homeId),String(dm.awayId)])+'</div></section>';
    html+='<section class="s8-panel"><h2>More Football on Score808</h2><div class="s8-league-links">'
      +'<a href="/league/premier-league/">Premier League</a><a href="/league/la-liga/">La Liga</a><a href="/league/serie-a/">Serie A</a>'
      +'<a href="/league/bundesliga/">Bundesliga</a><a href="/league/ligue-1/">Ligue 1</a><a href="/league/indonesia-liga-1/">Indonesia Liga 1</a>'
      +'<a href="/league/champions-league/">Champions League</a></div></section></aside></div>'
      +'<a class="s8-backlink" href="/live-scores/">&lsaquo; Back to all live scores</a>';
    box.innerHTML=html;
    if(analysis&&analysis.leagueStandings&&analysis.leagueStandings.length){
      fetchMergedStandings(dm.leagueId,id).then(function(merged){
        var el=$('s8DetailStandings');
        if(el&&merged.leagueStandings.length)
          el.innerHTML=standingsTable(merged,1,[String(dm.homeId),String(dm.awayId)]);
      }).catch(function(){});
    }
    /* auto-refresh skor saat live */
    if(isLive(dm))setTimeout(renderMatchPage,30000);
  });
}
function tickClock(){var el=$('s8Clock');if(!el)return;
  el.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date())+' '+tzName();}
function setDate(ymd){state.date=ymd;
  if($('s8DateInput'))$('s8DateInput').value=ymd;
  if($('s8DateLabel'))$('s8DateLabel').textContent=fmtDateLabel(ymd);
  var fw=$('s8FeaturedWrap');if(fw&&ymd!==localToday())fw.style.display='none';
  loadSchedules(false);}
function initNav(){
  var btn=$('s8MenuBtn'),nav=$('s8Nav');
  if(btn&&nav){btn.addEventListener('click',function(){
    var open=nav.classList.toggle('open');
    btn.setAttribute('aria-expanded',open?'true':'false');
    btn.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');});}
  var path=location.pathname;
  document.querySelectorAll('.s8-nav a,.s8-bottomnav a').forEach(function(a){
    if(a.getAttribute('href')===path)a.setAttribute('aria-current','page');});
}
function init(){
  initNav();
  tickClock();setInterval(tickClock,1000);
  var y=$('s8Year');if(y)y.textContent=new Date().getFullYear();
  if($('s8MatchDetail')){renderMatchPage();return;}
  if(!$('s8Matches'))return;
  var chips=$('s8Chips');
  chips.innerHTML=POPULAR.map(function(p,i){return '<button class="s8-chip'+(i===0?' active':'')+'" data-chip="'+esc(p[1])+'" type="button">'+esc(p[0])+'</button>';}).join('');
  chips.addEventListener('click',function(e){var b=e.target.closest('[data-chip]');if(!b)return;
    chips.querySelectorAll('.s8-chip').forEach(function(x){x.classList.remove('active');});
    b.classList.add('active');state.chip=b.getAttribute('data-chip');renderAll();});
  var tabs=$('s8Tabs');
  tabs.querySelectorAll('[data-tab]').forEach(function(b){b.classList.toggle('active',b.getAttribute('data-tab')===state.tab);});
  tabs.addEventListener('click',function(e){var b=e.target.closest('[data-tab]');if(!b)return;
    tabs.querySelectorAll('.s8-btn').forEach(function(x){x.classList.remove('active');});
    b.classList.add('active');state.tab=b.getAttribute('data-tab');renderAll();});
  var search=$('s8Search');if(state.query)search.value=state.query;
  var searchTimer;
  search.addEventListener('input',function(e){clearTimeout(searchTimer);
    searchTimer=setTimeout(function(){state.query=e.target.value.trim();renderAll();},180);});
  $('s8PrevDay').addEventListener('click',function(){setDate(addDays(state.date,-1));});
  $('s8NextDay').addEventListener('click',function(){setDate(addDays(state.date,1));});
  $('s8Today').addEventListener('click',function(){setDate(localToday());});
  $('s8DateInput').addEventListener('change',function(e){if(e.target.value)setDate(e.target.value);});
  $('s8Refresh').addEventListener('click',function(){loadSchedules(false);});
  $('s8LeagueSelect').addEventListener('change',function(e){if(e.target.value){var p=e.target.value.split('|');loadStandings(p[0],p[1]);}});
  document.querySelectorAll('[data-standing]').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('[data-standing]').forEach(function(x){x.classList.remove('active');});
      b.classList.add('active');state.standingType=+b.getAttribute('data-standing');
      if(state.standingsData)$('s8StandingsBody').innerHTML=standingsTable(state.standingsData,state.standingType,null);});});
  setDate(localToday());
  setInterval(function(){if(!document.hidden)loadSchedules(true);},30000);
  if(page==='standings'){var st=$('standings');if(st)setTimeout(function(){st.scrollIntoView({behavior:'smooth',block:'start'});},600);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
