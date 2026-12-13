'use strict';
/* VCore Sensi — gerador de sensibilidade (JS puro). Sem acesso ao jogo. */
const STYLES={
 padrao:{n:'Padrão',i:'🎯',d:'Uso geral, controle estável',b:{geral:100,vermelho:95,x2:90,x4:85,awm:70,olhadinha:100},btn:50},
 alta:{n:'Alta',i:'⚡',d:'Giros rápidos, pouco swipe',b:{geral:150,vermelho:140,x2:130,x4:120,awm:90,olhadinha:130},btn:45},
 rush:{n:'Rush',i:'🔥',d:'Combate próximo e agressivo',b:{geral:175,vermelho:165,x2:150,x4:135,awm:100,olhadinha:150},btn:60},
 equilibrado:{n:'Equilibrado',i:'⚖️',d:'Meio-termo entre precisão e velocidade',b:{geral:125,vermelho:115,x2:105,x4:95,awm:80,olhadinha:115},btn:52},
 suave:{n:'Suave',i:'🌊',d:'Mira lenta, mais precisão',b:{geral:70,vermelho:65,x2:60,x4:55,awm:45,olhadinha:70},btn:42}};
const LBL={geral:'Geral',vermelho:'Ponto vermelho',x2:'Mira 2x',x4:'Mira 4x',awm:'Mira AWM',olhadinha:'Olhadinha'};
const REF=6.5,K='vcore-sensi-v1';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let st={style:null,inches:null,last:null,favs:[]};
const load=()=>{try{Object.assign(st,JSON.parse(localStorage.getItem(K)||'{}'))}catch{}};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch{}};
/* Fórmulas:
 fator de tela f = clamp(1 - 0.06*(pol - 6.5), 0.85, 1.15)  -> telas maiores têm mais distância física de arraste, então reduz sensibilidade; menores aumentam.
 sensibilidade = clamp(round(base_do_estilo * f + ruido), 0, 200)
 botão de tiro % = clamp(round(base_btn - 4*(pol - 6.5) + ruido/2), 0, 100)
 ruido = 0 na 1ª geração; inteiro aleatório em [-4,4] ao "Gerar novamente". */
function gerar(style,inches,variar){
 const s=STYLES[style],f=clamp(1-0.06*(inches-REF),0.85,1.15),r=()=>variar?Math.round(Math.random()*8-4):0,vals={};
 for(const k in s.b)vals[k]=clamp(Math.round(s.b[k]*f+r()),0,200);
 return{style,inches,vals,btn:clamp(Math.round(s.btn-4*(inches-REF)+r()/2),0,100),f:+f.toFixed(2)};}
const validInches=()=>{const v=parseFloat(String($('inches').value).replace(',','.'));return v>=3&&v<=13?v:null};
function msg(id,t){$(id).textContent=t}
function renderStyles(){const w=$('styles');w.innerHTML='';
 for(const k in STYLES){const s=STYLES[k],b=document.createElement('button');b.className='style';b.setAttribute('role','radio');b.setAttribute('aria-checked',st.style===k);
  b.innerHTML=`<span class="ic">${s.i}</span><b>${s.n}</b><small>${s.d}</small>`;
  b.onclick=()=>{st.style=k;save();renderStyles()};w.appendChild(b)}}
function text(g){const s=STYLES[g.style];return `VCore Sensi — ${s.n} (${g.inches}")\n`+Object.keys(LBL).map(k=>`${LBL[k]}: ${g.vals[k]}`).join('\n')+`\nBotão de tiro: ${g.btn}%`}
function renderResult(){const g=st.last;if(!g)return;$('result').hidden=false;
 $('meta').textContent=`Estilo: ${STYLES[g.style].n} · Tela: ${g.inches}" · Fator de tela: ${g.f}`;
 $('cards').innerHTML=Object.keys(LBL).map(k=>`<div class="c"><span>${LBL[k]}</span><strong>${g.vals[k]}</strong></div>`).join('')+`<div class="c btn"><span>Botão de tiro</span><strong>${g.btn}%</strong></div>`;}
function renderFavs(){$('favSec').hidden=!st.favs.length;$('favs').innerHTML='';
 st.favs.forEach((g,i)=>{const li=document.createElement('li');li.innerHTML=`<span>${STYLES[g.style].n} ${g.inches}" · Geral ${g.vals.geral} · Botão ${g.btn}%</span>`;
  const o=document.createElement('button');o.textContent='Abrir';o.onclick=()=>{st.last=g;save();renderResult();scrollTo({top:$('result').offsetTop})};
  const d=document.createElement('button');d.textContent='Excluir';d.onclick=()=>{st.favs.splice(i,1);save();renderFavs()};
  li.append(o,d);$('favs').appendChild(li)})}
function run(v){if(!st.style){msg('devMsg','Escolha um estilo de mira primeiro.');scrollTo({top:0,behavior:'smooth'});return}
 const i=validInches();if(!i){msg('devMsg','Informe o tamanho da tela entre 3 e 13 polegadas.');$('inches').focus();return}
 st.inches=i;st.last=gerar(st.style,i,v);save();renderResult();msg('resMsg','');$('result').scrollIntoView({behavior:'smooth'})}
$('btnGen').onclick=()=>run(false);$('btnRegen').onclick=()=>run(true);
$('btnConfirm').onclick=()=>{const i=validInches();if(!i)return msg('devMsg','Valor inválido. Use entre 3 e 13 polegadas.');st.inches=i;save();msg('devMsg',`Tamanho confirmado: ${i}"`)};
$('btnSearch').onclick=()=>{const m=$('model').value.trim();if(!m)return msg('devMsg','Digite o modelo do celular.');
 window.open('https://www.google.com/search?q='+encodeURIComponent(m+' ficha técnica tamanho da tela polegadas'),'_blank','noopener')};
/* Preenchimento automático: consulta a Wikipédia (en) e só sugere se achar "N-inch" no texto. Nunca inventa. */
$('btnAuto').onclick=async()=>{const m=$('model').value.trim();if(!m)return msg('devMsg','Digite o modelo do celular.');
 msg('devMsg','Buscando…');
 try{const u='https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&gsrsearch='+encodeURIComponent(m+' smartphone')+'&prop=extracts&exintro=1&explaintext=1';
  const j=await (await fetch(u)).json(),p=j.query&&Object.values(j.query.pages)[0];
  const x=p&&p.extract&&p.extract.match(/(\d{1,2}(?:\.\d{1,2})?)[\s-]*(?:inch|in\b|″|")/i);
  if(!x)return msg('devMsg','Não encontrei o tamanho com segurança. Use "Pesquisar ficha técnica" e digite manualmente.');
  $('inches').value=x[1];msg('devMsg',`Sugestão de "${p.title}" (Wikipédia): ${x[1]}". Confira e clique em Confirmar tamanho.`)}
 catch{msg('devMsg','Sem conexão ou fonte indisponível. Preencha manualmente.')}};
$('btnCopy').onclick=async()=>{if(!st.last)return;try{await navigator.clipboard.writeText(text(st.last));msg('resMsg','Configuração copiada.')}catch{msg('resMsg','Não foi possível copiar neste navegador.')}};
$('btnSave').onclick=()=>{if(!st.last)return;st.favs.unshift(st.last);st.favs=st.favs.slice(0,20);save();renderFavs();msg('resMsg','Configuração salva nos favoritos.')};
/* PWA */
let dp=null;const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e});
addEventListener('appinstalled',()=>msg('insMsg','Aplicativo instalado.'));
$('btnInstall').onclick=async()=>{
 if(standalone)return msg('insMsg','O app já está aberto como aplicativo instalado.');
 if(dp){dp.prompt();const r=await dp.userChoice;dp=null;return msg('insMsg',r.outcome==='accepted'?'Instalação aceita. Aguarde o ícone aparecer.':'Instalação cancelada.')}
 if(ios)return msg('insMsg','No iPhone/iPad (Safari): toque em Compartilhar e depois em "Adicionar à Tela de Início".');
 msg('insMsg','Verificando (versão 7)…');const p=await diag();
 msg('insMsg',p.length?'Não dá para instalar ainda. Problemas encontrados: '+p.join('; ')+'.':'O site está pronto, mas o navegador não liberou a instalação agora. Abra direto no Chrome (não dentro de outro app) e use menu ⋮ > Instalar app. Se já instalou, o botão não aparece.')};
/* Diagnóstico real dos requisitos de instalação PWA. */
async function diag(){const p=[];if(!isSecureContext)p.push('o site não está em HTTPS');
 try{const r=await fetch('manifest.webmanifest',{cache:'no-store'});if(!r.ok)p.push('manifest.webmanifest não encontrado no servidor');
  else{const m=await r.json();for(const i of m.icons||[]){try{const x=await fetch(new URL(i.src,r.url),{cache:'no-store'});if(!x.ok)p.push('ícone ausente: '+new URL(i.src,r.url).href)}catch{p.push('ícone ausente: '+new URL(i.src,r.url).href)}}}}
 catch{p.push('não consegui ler o manifest')}
 try{const g=await navigator.serviceWorker.getRegistration();if(!g)p.push('service-worker.js não foi registrado (arquivo ausente ou com erro)')}catch{p.push('service worker não suportado')}
 return p}
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('service-worker.js').catch(e=>console.warn('SW:',e)));
load();if(st.inches)$('inches').value=st.inches;renderStyles();renderResult();renderFavs();
