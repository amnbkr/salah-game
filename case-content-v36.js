const guides={Nourhan:'nourhan-v26/front-hd.webp',Shehata:'kit-v33/shehata/front.webp',Mina:'kit-v36/mina/front.webp'};
const page=(title,body)=>({title,body});
const p=t=>'<p>'+t+'</p>';
const source=(url,label)=>'<a class="case-source" href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const quote=(text,who,ctx,url)=>'<blockquote>“'+text+'”</blockquote><p class="case-attribution">'+who+'</p>'+p(ctx)+source(url,'Liverpool FC · original interview');
const term=(abbr,meaning,detail)=>'<div class="term"><strong>'+abbr+'</strong><div><b>'+meaning+'</b>'+p(detail)+'</div></div>';
export const places=[
 ['Nagrig','Egypt','1992–2005','Salah’s home village and the starting point of his football journey.',31.0,30.85],
 ['Cairo','Egypt','2006–2012','Al Mokawloon gave Salah his route into professional football.',31.24,30.04],
 ['Basel','Switzerland','2012–2014','His first European club, a new language environment and a platform for development.',7.59,47.56],
 ['London','England','2014–2015','Chelsea tested Salah at Premier League level, but first-team opportunities were limited.',-.19,51.48],
 ['Florence','Italy','2015','Fiorentina provided playing time and an opportunity to rebuild momentum.',11.25,43.77],
 ['Rome','Italy','2015–2017','AS Roma helped turn Salah into a consistent elite attacking talent.',12.46,41.93],
 ['Liverpool','England','2017–2022 (case)','The club where sporting success and commercial influence converged in the contract decision.',-2.96,53.43],
 ['Colombia','South America','Representation','Ramy Abbas’s Colombian background connects the case to a global network of representation. This is not a club stop.',-74.1,4.7]
];
export const chapters={
 summary:{title:'Executive summary',guide:'Nourhan',pages:[
 page('Elite talent and value creation',p('The Harvard Business School case on Mohamed Salah examines the intersection of elite talent management, strategic partnerships, and value creation in professional sports. Following his remarkable rise from Egypt to international football prominence, Salah evolved into an asset whose value extended well beyond his on-field performance. His sporting achievements at Liverpool, combined with his global recognition and commercial influence, positioned him as both a key contributor to the club\'s competitive success and a powerful personal brand. The case illustrates how exceptional individual performance can generate multiple dimensions of value, creating new challenges for organisations seeking to attract, retain, and reward high-performing talent.')),
 page('Strategic partnership',p("At the centre of the case is the strategic partnership between Salah and his representative, Ramy Abbas, whose role encompassed contract negotiations, commercial agreements, and the management of Salah's image rights. Their relationship highlights the importance of trust, aligned interests, and professional representation in maximising an individual's long-term value. As Salah's sporting and commercial influence expanded, the complexity of managing his career increased, requiring decisions that balanced immediate financial rewards with long-term brand positioning and career objectives. This dynamic provides a broader business perspective on the management of high-value talent and the role of strategic partnerships in creating and protecting competitive advantage.")),
 page('The 2022 managerial dilemma',p("The central managerial dilemma emerges in 2022, when Salah and Liverpool faced a challenging contract-renewal negotiation. While both parties expressed an interest in continuing their relationship, their differing expectations regarding compensation, guaranteed earnings, performance-related incentives, and commercial value created a significant negotiation gap. The case raises a fundamental strategic question: how can an organisation fairly recognise and retain exceptional talent while protecting its financial interests and maintaining organisational sustainability? More broadly, it invites examination of negotiation strategy, talent valuation, incentive design, risk allocation, and relationship management, demonstrating that successful agreements depend not simply on reaching a financial compromise, but on understanding and reconciling the underlying interests of both parties."))
 ]},
 terms:{title:'Abbreviations and definitions',guide:'Shehata',pages:[
 page('Football institutions',term('FIFA','Fédération Internationale de Football Association','Global governing body for association football.')+term('UEFA','Union of European Football Associations','Governs European football and organizes the Champions League.')+term('FA','The Football Association','Governing body for football in England.')+term('CAS','Court of Arbitration for Sport','Independent arbitration body that resolves sports disputes.')),
 page('Competitions and clubs',term('PL','Premier League','England’s top-tier men’s football league.')+term('CFC','Chelsea Football Club','English club Salah joined in 2014.')+term('AS Roma','Associazione Sportiva Roma','Italian club Salah played for before Liverpool.')),
 page('Individual recognition',term('Golden Ball','Tournament best-player award','Salah won the Golden Ball at the 2019 FIFA Club World Cup.')+term('Ballon d’Or','Annual individual football award','A separate award from the FIFA Club World Cup Golden Ball.')+source('https://inside.fifa.com/tournaments/mens/clubworldcup/qatar2019/news/salah-headlines-qatar-2019-award-winners-3063647','FIFA · 2019 award winners'))
 ]},
 characters:{title:'Characters',guide:'Shehata',pages:[
 page('Mohamed Salah',p('Egyptian forward and the central decision maker. His elite performance, fan following and commercial opportunities make him a high-value talent.')+p('Case perspective: balance sporting ambition, financial security and long-term brand value.')),
 page('Ramy Abbas Issa',p('Salah’s lawyer and representative. His remit includes contract negotiations, commercial agreements and image rights.')+p('Case perspective: a trusted partnership that aligns interests and negotiates total value, not simply salary.')),
 page('Jürgen Klopp',p('Liverpool manager during the case’s central 2022 negotiation. His sporting strategy depended on creating a high-performing team.')+p('Case perspective: retain elite contributors while protecting team balance and culture.')),
 page('Sadio Mané',p('A key member of Liverpool’s attacking line alongside Salah. His departure in 2022 provides context for squad planning and talent retention.')+p('Case perspective: individual talent decisions affect the wider team and competitive strategy.')),
 page('Arne Slot',p('Liverpool head coach appointed after the historical 2022 decision. He began the role in June 2024.')+p('Post-case context: leadership succession and the ongoing importance of retaining talent.')+source('https://www.liverpoolfc.com/news/arne-slot-begins-role-liverpool-fc-head-coach','Liverpool FC · appointment context'))
 ]},
 map:{title:'Map',guide:'Mina',pages:places.map(x=>page(x[0],''))},
 quotes:{title:'Quotes',guide:'Darin',pages:[
 page('Shared interest',quote('Mo wants to stay, we want Mo to stay.','Jürgen Klopp · 12 January 2022','The core question was how to reconcile the parties’ interests in a new contract.','https://www.liverpoolfc.com/news/jurgen-klopp-mohamed-salahs-future')),
 page('Looking ahead',quote('I feel great and [I am] excited to win trophies with the club.','Mohamed Salah · 1 July 2022','After the new agreement was announced, Salah emphasized sporting ambition.','https://www.liverpoolfc.com/news/mohamed-salah-signs-new-long-term-lfc-contract'))
 ]},
 social:{title:'Salah’s social life',guide:'Raneem',pages:[
 page('Family',p('Salah married Magi in his home village in 2013. The couple’s daughter Makka is named after the holy city. His family and home community remain part of his public story.')+source('https://www.uefa.com/uefachampionsleague/news/0250-0c511bb9a89c-e0ff5e83272e-1000--how-great-is-liverpool-and-egypt-s-mohamed-salah/','UEFA · Salah profile')),
 page('Finance',p('As the case describes, Salah generates value through both sporting compensation and sponsorships. These commercial interests create opportunities and risks that must be considered alongside the club contract.')+p('Separate guaranteed compensation, performance incentives and endorsement income. Public estimates do not establish personal wealth.')),
 page('Fans',p('Salah’s success connects local pride in Nagrig, national support in Egypt and an international Liverpool fanbase. His public recognition amplifies both his personal brand and the club’s reach.')+source('https://www.uefa.com/uefachampionsleague/news/0250-0c511bb9a89c-e0ff5e83272e-1000--how-great-is-liverpool-and-egypt-s-mohamed-salah/','UEFA · Salah profile')),
 page('Language',p('Salah’s move from Egypt to Switzerland involved adapting to an unfamiliar culture and communication environment. His public interviews in English reflect the importance of cross-cultural communication in a global career.')),
 page('Dress and public image',p('Club kits communicate sporting identity, while clothing at public appearances and in commercial campaigns is part of an athlete’s visible brand. Personal image and professional reputation can create value beyond match performance.'))
 ]}
};
export function renderCasePage(key,index){
 const ch=chapters[key],item=ch.pages[index];
 if(key!=='map')return '<h2>'+item.title+'</h2>'+item.body+(key==='characters'?'<button class="fm-utility lineup-button" id="openLineup">View player lineup <span>△</span></button>':'')+(key==='summary'?'<p class="case-citation">Mohamed Salah – Harvard Business School Case 9-524-031</p>':'');
 const pins=places.map((d,i)=>'<button type="button" class="world-pin" aria-label="'+d[0]+'" title="'+d[0]+'" data-place="'+i+'"><span>'+(i+1)+'</span><b>'+d[0]+'</b></button>').join('');
 const map=globalThis.roadAsset?.('case-map-v32.svg')||'case-map-v32.svg';
 return '<div class="world-map" id="worldMap" aria-label="Career map"><div id="mapPlane" class="map-plane"><img src="'+map+'" alt="Map of Europe, Egypt and northern South America"></div><div class="map-pins">'+pins+'</div><button id="mapViewToggle" class="map-view-toggle" type="button">Overview <kbd>O</kbd></button></div><div class="place-info"><div><h2 id="placeTitle"></h2><span class="place-era" id="placeEra"></span></div><p id="placeDescription"></p></div><div class="place-list">'+places.map((d,i)=>'<button data-place="'+i+'">'+d[0]+'</button>').join('')+'</div>';

}
export {guides};
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
export const mapPoint = d=>[(d[4]+86)/132,(63-d[5])/72];
export function updateMapPage(parent,index,overview=false){
 const place=places[index],map=parent.querySelector('#worldMap'),plane=parent.querySelector('#mapPlane'),[x,y]=mapPoint(place);
 const scale=overview?1:index<=1?8.5:index===7?6.5:5.8;
 const tx=clamp(.5-x*scale,1-scale,0),ty=clamp(.5-y*scale,1-scale,0);
 plane.style.transform='translate('+(tx*100)+'%,'+(ty*100)+'%) scale('+scale+')';
 map.dataset.overview=String(overview);map.dataset.place=place[0];
 map.querySelectorAll('.world-pin').forEach((pin,i)=>{
   const [px,py]=mapPoint(places[i]);const left=(tx+px*scale)*100,top=(ty+py*scale)*100;
   pin.style.left=left+'%';pin.style.top=top+'%';pin.classList.toggle('active',i===index);pin.setAttribute('aria-current',String(i===index));
   pin.classList.toggle('off-map',left<0||left>100||top<0||top>100);
   // All destinations remain accessible below the map; the focus view shows only the active pin.
   pin.tabIndex=overview||i===index?0:-1;
 });
 const title=parent.querySelector('#placeTitle');title.textContent=place[0]+' ';const country=document.createElement('small');country.textContent=place[1];title.append(country);
 parent.querySelector('#placeEra').textContent=place[2];parent.querySelector('#placeDescription').textContent=place[3];
 parent.querySelectorAll('.place-list button').forEach((button,i)=>{button.classList.toggle('active',i===index);button.setAttribute('aria-current',String(i===index))});
 const toggle=parent.querySelector('#mapViewToggle');toggle.innerHTML=(overview?'Focus location':'Overview')+' <kbd>O</kbd>';toggle.setAttribute('aria-label',overview?'Zoom to '+place[0]:'Show full map');toggle.setAttribute('aria-pressed',String(overview));
}

