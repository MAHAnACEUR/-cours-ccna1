(()=>{
'use strict';
const blue='#2563eb', teal='#087f85', purple='#7c3aed', orange='#b45309', gray='#64748b';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const txt=(x,y,t,size=16,color='currentColor')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="'+size+'">'+t+'</text>';
const box=(x,y,w,t,c=blue,h=44)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="7" fill="'+c+'"/>'+txt(x+w/2,y+h/2+5,t,15,'white');
const row=(values,y,colors=[],width=70)=>values.map((v,i)=>box((760-values.length*width)/2+i*width+3,y,width-6,v,colors[i]||blue)).join('');
const line=(x,y,X,Y,c=gray)=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'" stroke="'+c+'" stroke-width="3" fill="none"/>';
const packet=(x,y,X,Y)=>reduced?'<circle cx="'+X+'" cy="'+Y+'" r="7" fill="'+orange+'"/>':'<circle r="7" fill="'+orange+'"><animateMotion dur="1.5s" repeatCount="indefinite" path="M'+x+' '+y+' L'+X+' '+Y+'"/></circle>';
const arrow=(x,y,X,Y)=>line(x,y,X,Y,teal)+packet(x,y,X,Y);
const step=(title,desc,draw)=>({title,desc,draw});
const network=(labels,active)=>{const xs=labels.map((_,i)=>90+i*580/(labels.length-1));return xs.slice(1).map((x,i)=>line(xs[i],110,x,110)).join('')+labels.map((l,i)=>box(xs[i]-78,88,156,l,active.includes(i)?teal:gray)).join('')};
const eui=(mac)=>{const a=mac.split(':'), b=[...a.slice(0,3),'ff','fe',...a.slice(3)], c=[...b];c[0]=(parseInt(c[0],16)^2).toString(16).padStart(2,'0');const g=[0,2,4,6].map(i=>c[i]+c[i+1]);const full=['fe80','0000','0000','0000',...g];let best=0,len=0;for(let i=0;i<8;){if(full[i]!=='0000'){i++;continue}let j=i;while(j<8&&full[j]==='0000')j++;if(j-i>len){best=i;len=j-i}i=j}const short=full.map(v=>parseInt(v,16).toString(16));const lla=short.slice(0,best).join(':')+'::'+short.slice(best+len).join(':');return [
step('Séparer la MAC','Six octets de 8 bits : deux blocs de 24 bits.',()=>row(a,55,[blue,blue,blue,teal,teal,teal])+txt(380,140,'24 bits + 24 bits = 48 bits')),
step('Insérer FF:FE','Deux octets supplémentaires portent la longueur à 64 bits.',()=>row(b,55,[blue,blue,blue,orange,orange,teal,teal,teal])+txt(380,140,'48 + 16 = 64 bits')),
step('Inverser le bit U/L','XOR 02 : seul le deuxième bit de poids faible change.',()=>row(parseInt(b[0],16).toString(2).padStart(8,'0').split(''),25,[blue,blue,blue,blue,blue,blue,orange,blue],52)+txt(380,100,'XOR 00000010')+row(parseInt(c[0],16).toString(2).padStart(8,'0').split(''),120,[blue,blue,blue,blue,blue,blue,orange,blue],52)+txt(380,198,b[0]+' → '+c[0])),
step('Regrouper en hextets','Chaque paire d’octets forme un groupe de 16 bits.',()=>row(c,22,[orange,blue,blue,orange,orange,teal,teal,teal])+txt(380,100,'↓  Regroupement par deux')+row(g,125,[teal,teal,teal,teal],125)),
step('Ajouter le préfixe local','Les 64 premiers bits sont fe80:0000:0000:0000 ; les suivants constituent l’identifiant.',()=>row(full,40,[purple,purple,purple,purple,teal,teal,teal,teal],87)+txt(380,120,'Préfixe /64 + identifiant /64')+box(60,145,640,lla,teal))
]};
const demos={
structure:()=>[
step('IPv4 : 32 bits','Quatre octets, chacun de 8 bits. 2³² combinaisons théoriques.',()=>row(['8','8','8','8'],55,Array(4).fill(gray))+txt(380,140,'4 × 8 = 32 bits')),
step('IPv6 : 128 bits','Seize octets, regroupés en huit hextets.',()=>row(Array(8).fill('16 bits'),55,[],90)+txt(380,140,'8 × 16 = 128 bits')),
step('Comparer les capacités','La longueur quadruple, mais le nombre de combinaisons est multiplié par 2⁹⁶.',()=>box(60,30,640,'IPv4 : 2³² ≈ 4,29 milliards',gray)+box(60,100,640,'IPv6 : 2¹²⁸ ≈ 3,4 × 10³⁸',teal))],
traffic:()=>['Unicast','Multicast','Anycast','Broadcast IPv4 uniquement'].map((t,i)=>step(t,['Un seul destinataire précis.','Toutes les interfaces membres du groupe.','Une seule instance parmi celles qui partagent une adresse, selon le routage.','IPv6 ne définit pas de broadcast IP.'][i],()=>{const targets=[[1],[0,2],[0],[0,1,2,3]][i];return box(302,15,156,'Émetteur')+[0,1,2,3].map(j=>{const x=105+j*183;return (targets.includes(j)?arrow(380,60,x,145):line(380,60,x,145))+box(x-68,145,136,'PC '+(j+1),targets.includes(j)?teal:gray)}).join('')+ (i===2?txt(380,217,'Instances : même adresse anycast'): '')})),
scope:()=>[
step('Adresse de liaison locale','La LLA fe80::25 permet les échanges sur le lien, sans routage inter-réseaux.',()=>box(25,75,170,'Poste IPv6')+arrow(195,97,270,97)+box(270,75,465,'LLA : fe80::25',purple)),
step('Adresse globale','Une GUA permet le routage global si le préfixe et les règles réseau le permettent.',()=>box(25,75,170,'Poste IPv6')+line(195,97,270,47)+box(270,25,465,'GUA : 2001:db8:abcd:12::25',teal)+box(270,100,465,'LLA : fe80::25',purple)),
step('Adresse locale unique','Une ULA facultative peut servir aux réseaux internes routés.',()=>box(25,85,170,'Poste IPv6')+[ ['GUA : 2001:db8:abcd:12::25',teal],['LLA : fe80::25',purple],['ULA : fd12:3456:789a::25',gray]].map(([v,c],i)=>line(195,107,270,37+i*66)+box(270,15+i*66,465,v,c)).join(''))],
eui,
ndp:()=>[
step('Identifier le voisin','Le poste veut joindre 2001:db8::1234:5678 sur son lien.',()=>network(['Poste','Voisin cible'],[0])+txt(380,45,'Cible : 2001:db8::1234:5678')),
step('Calculer le multicast','Les 24 derniers bits 34:5678 donnent ff02::1:ff34:5678.',()=>row(['ff02','0000','0000','0000','0000','0001','ff34','5678'],55,[purple,purple,purple,purple,purple,purple,teal,teal],88)+txt(380,145,'MAC multicast : 33:33:ff:34:56:78')),
step('Envoyer NS (type 135)','La sollicitation atteint le groupe multicast ; le champ Target Address identifie la cible.',()=>network(['Poste','Voisin cible'],[0,1])+arrow(170,70,590,70)+txt(380,45,'NS → ff02::1:ff34:5678')),
step('Recevoir NA (type 136)','Le voisin répond normalement en unicast avec son adresse de liaison.',()=>network(['Poste','Voisin cible'],[0,1])+arrow(590,70,170,70)+txt(380,45,'NA → poste')),
step('Alimenter le cache','Le poste peut désormais construire la trame Ethernet destinée au voisin.',()=>network(['Poste','Voisin cible'],[0,1])+arrow(170,70,590,70)+txt(380,45,'Paquet IPv6 dans une trame Ethernet'))],
subnets:()=>[
step('Préfixe attribué','Le campus reçoit 2001:db8:abcd::/48 (documentation).',()=>box(150,45,460,'2001:db8:abcd::/48',blue)+txt(380,140,'48 bits fixes')),
step('Réserver le Subnet ID','64 − 48 = 16 bits pour identifier les sous-réseaux.',()=>box(20,50,270,'Préfixe : 48 bits')+box(295,50,145,'ID : 16 bits',purple)+box(445,50,295,'Interface : 64 bits',teal)+txt(380,140,'2¹⁶ = 65 536 réseaux /64')),
step('Attribuer les réseaux','Quatre LAN distincts, chacun avec son propre /64.',()=>box(220,15,320,'2001:db8:abcd::/48')+['Étudiants','Formateurs','Serveurs','Invités'].map((s,i)=>{const x=95+i*190;return line(380,59,x,110)+box(x-85,110,170,s,teal)+txt(x,180,':'+(i+1)+'::/64')}).join('')),
step('Adresser les interfaces','Chaque LAN /64 dispose de 64 bits d’identifiant d’interface.',()=>box(45,40,330,'2001:db8:abcd:1',blue)+box(380,40,335,'0000:0000:0000:0010',teal)+txt(380,135,'2⁶⁴ combinaisons par /64'))],
interlan:()=>[
step('Comparer les réseaux','PC A : 2001:db8:cafe:1::10 ; PC B : 2001:db8:cafe:2::10.',()=>network(['PC A / LAN 1','Routeur R1','PC B / LAN 2'],[0])+txt(380,45,'Destination hors du lien local')),
step('Joindre la passerelle','PC A résout la MAC du prochain saut fe80::1 via NDP.',()=>network(['PC A','Routeur R1','PC B'],[0,1])+arrow(170,70,300,70)+txt(235,45,'Trame 1')),
step('Router le paquet','R1 sélectionne le réseau connecté /64 et décrémente Hop Limit.',()=>network(['PC A','Routeur R1','PC B'],[1])+txt(380,45,'Recherche : 2001:db8:cafe:2::/64')),
step('Transmettre sur le second LAN','R1 résout le voisin puis construit une nouvelle trame. Les adresses IPv6 source et destination restent inchangées.',()=>network(['PC A','Routeur R1','PC B'],[1,2])+arrow(460,70,590,70)+txt(525,45,'Trame 2')),
step('Retour','PC B répond via sa passerelle. Les deux sens doivent disposer d’un chemin.',()=>network(['PC A','Routeur R1','PC B'],[0,1,2])+arrow(590,70,460,70)+arrow(300,70,170,70))],
rsra:()=>[
step('Démarrage','Le poste possède une LLA et recherche un routeur.',()=>network(['Poste','Routeur'],[0])+txt(380,45,'fe80::25')),
step('RS : sollicitation','ICMPv6 type 133, destination habituelle ff02::2.',()=>network(['Poste','Routeur'],[0,1])+arrow(170,70,590,70)+txt(380,45,'RS · type 133')),
step('RA : annonce','ICMPv6 type 134 : préfixe, durée de vie du routeur, indicateurs.',()=>network(['Poste','Routeur'],[0,1])+arrow(590,70,170,70)+txt(380,45,'RA · type 134')),
step('Configurer le poste','SLAAC si A est actif ; passerelle si durée de vie positive ; DHCPv6 selon les indicateurs et la politique.',()=>box(40,25,680,'Préfixe 2001:db8:cafe:1::/64',blue)+box(40,90,680,'Passerelle fe80::1',teal))],
transition:()=>[
step('Dual Stack','Deux piles sur chaque équipement : IPv4 et IPv6 coexistent.',()=>box(30,25,180,'IPv4',blue)+box(550,25,180,'IPv4',blue)+arrow(210,47,550,47)+box(30,100,180,'IPv6',teal)+box(550,100,180,'IPv6',teal)+arrow(210,122,550,122)),
step('Tunnel : encapsulation','Le paquet IPv6 reste intact dans un paquet IPv4 entre les extrémités du tunnel.',()=>box(15,80,140,'Réseau IPv6',teal)+box(605,80,140,'Réseau IPv6',teal)+box(205,55,350,'Enveloppe IPv4',blue,100)+box(290,105,230,'Paquet IPv6',teal)+arrow(155,35,605,35)),
step('NAT64 : traduction','Une passerelle traduit les communications d’un client IPv6 vers un serveur IPv4.',()=>network(['Client IPv6','NAT64','Serveur IPv4'],[0,1,2])+arrow(170,70,300,70)+arrow(460,70,590,70)+txt(235,45,'IPv6')+txt(525,45,'IPv4'))],
compression:()=>[
step('Adresse complète','Huit hextets de quatre chiffres.',()=>row(['2001','0db8','cafe','0001','0000','0000','0000','0c30'],55,[],88)),
step('Supprimer les zéros initiaux','Ne supprimer que les zéros à gauche de chaque hextet.',()=>row(['2001','db8','cafe','1','0','0','0','c30'],55,[],88)),
step('Compresser la suite nulle','Une seule occurrence de :: remplace les trois hextets nuls.',()=>row(['2001','db8','cafe','1','::','c30'],55,[blue,blue,blue,blue,purple,blue],110)+txt(380,145,'2001:db8:cafe:1::c30'))]
};
function init(root){
 const kind=root.dataset.v6Demo, factory=demos[kind];if(!factory)return;
 const q=s=>root.querySelector(s);let i=0,timer=null,steps=[];
 const mac=q('[data-mac]');const svg=q('svg'), title=q('[data-step]'),desc=q('[data-desc]'),prev=q('[data-prev]'),next=q('[data-next]'),play=q('[data-play]');
 function stop(){if(timer!==null)clearInterval(timer);timer=null;play.textContent='Lecture automatique';}
 function draw(){const s=steps[i];if(!s)return;title.textContent='Étape '+(i+1)+' / '+steps.length+' — '+s.title;desc.textContent=s.desc;svg.innerHTML='<title>'+s.title+'</title>'+s.draw();prev.disabled=i===0;next.disabled=i===steps.length-1;q('progress').max=steps.length;q('progress').value=i+1;if(i===steps.length-1)stop();}
 function refresh(){stop();i=0;const v=mac?mac.value.trim().toLowerCase():'';if(mac&&!/^(?:[0-9a-f]{2}:){5}[0-9a-f]{2}$/.test(v)){mac.setAttribute('aria-invalid','true');steps=[];title.textContent='MAC invalide';desc.textContent='Saisir six octets hexadécimaux séparés par des deux-points.';svg.innerHTML='';prev.disabled=next.disabled=play.disabled=true;q('progress').value=0;return;}if(mac)mac.setAttribute('aria-invalid','false');play.disabled=false;steps=factory(v);draw();}
 prev.onclick=()=>{stop();if(i>0)i--;draw();};next.onclick=()=>{stop();if(i<steps.length-1)i++;draw();};q('[data-reset]').onclick=()=>refresh();play.onclick=()=>{if(!steps.length)return;if(timer!==null){stop();return;}if(i===steps.length-1){i=0;draw();}play.textContent='Pause';timer=setInterval(()=>{if(i<steps.length-1){i++;draw();}else stop();},3500);};if(mac)mac.addEventListener('input',refresh);refresh();
}
function boot(){document.querySelectorAll('[data-v6-demo]').forEach(init)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();