/* Each Rätsel ends with its own little scene (owner's pick 19, 21 Dec 2026): after the fifth Aufgabe the host does
   what the child just helped with, inside the shared 2.2-second celebration. The Reh bounds into the forest, the
   friends get their berries, the fish swim off. Painted cast and library pictures only; reduced motion shows the
   last picture of the scene without movement.
   The scene lives outside the shared puzzle screen: it watches for the celebration card and adds itself to it, so
   no Aufgabe, interaction or review revision changes because of it. */
(function () {
  'use strict';
  const FK=window.FK,h=FK.h;
  // A sprite: [picture or '@portrait', size in % of the stage height, path of [x %, y %] points, delay ms, duration ms, flip]
  const fish=(d)=>['fish-swim',34,[[-10,60],[20,40],[50,62],[80,40],[110,58]],d,1500];
  const scenes={
    robot:[['forest-fir',62,[[82,40]],0,0],['oak-tree',70,[[92,36]],0,0],['@deer',58,[[-12,52],[20,30],[45,52],[68,30],[86,46]],0,1600]],
    picnic:[['@fox',46,[[20,48]],0,0],['@mouse',42,[[50,50]],0,0],['@bird',42,[[80,50]],0,0],
      ['forest-berry',20,[[50,-20],[20,40]],100,700],['forest-berry',20,[[50,-20],[50,40]],400,700],['forest-berry',20,[[50,-20],[80,40]],700,700]],
    rocket:[['@frog',54,[[50,58]],0,0],['rhyme-fly',22,[[10,20],[40,40],[70,15],[50,50]],0,1400],['rhyme-fly',22,[[90,30],[60,10],[30,45],[50,50]],200,1400]],
    add:[fish(0),fish(250),fish(500)],subtract:[fish(0),fish(300)],compare:[fish(0),fish(200),fish(400)],
    count:[['@hedgehog',52,[[50,58]],0,0],['ladybird',20,[[45,55],[25,10],[5,-20]],100,1300],['ladybird',20,[[55,55],[75,10],[95,-20]],300,1300]],
    neighbours:[['@kingfisher',48,[[10,10],[45,30],[55,70],[90,20]],0,1600],['fish-swim',26,[[55,80]],0,0]],
    syllable:[['forest-leaf',22,[[20,70]],0,0],['forest-leaf',22,[[45,70]],0,0],['forest-leaf',22,[[70,70]],0,0],['@bird',46,[[0,52],[20,40],[33,22],[45,40],[58,22],[70,40],[92,10]],0,1700]],
    'friends-bird':[['@bird',50,[[50,50]],0,0],['forest-flower',22,[[30,40],[18,10]],200,1100],['forest-flower',22,[[70,40],[82,10]],400,1100]],
    'read-puzzle':[['@owl',50,[[-10,60],[30,25],[70,35],[110,10]],0,1700]],
    vowels:[['@mouse',46,[[-10,58],[50,58],[110,58]],0,1600],['letter',30,[[50,30]],0,0]],
    'friends-badger':[['@badger',50,[[-10,56],[45,56]],0,1100],['forest-apple',22,[[75,58]],0,0]],
    'read-do':[['empty-basket',42,[[72,56]],0,0],['forest-apple',18,[[30,-10],[72,44]],200,800],['forest-mushroom',18,[[50,-10],[72,44]],600,800],['@badger',46,[[22,56]],0,0]],
    'friends-ibex':[['@ibex',50,[[10,64],[40,30],[70,50],[92,20]],0,1600]],
    bridge:[['fallen-log',40,[[50,66]],0,0],['@ibex',50,[[-10,46],[50,40],[110,46]],0,1700]],
    'friends-beaver':[['@beaver',50,[[30,56]],0,0],['forest-branch',30,[[30,40],[75,56]],200,900]],
    dam:[['fallen-log',30,[[66,74]],0,0],['forest-stone',26,[[86,74]],0,0],['@beaver',50,[[-10,56],[34,56]],0,900],['forest-branch',28,[[34,40],[76,52]],900,700]],
    mirror:[['@beaver',50,[[50,56]],0,0],['forest-leaf',22,[[20,50],[10,10]],100,1200],['forest-leaf',22,[[80,50],[90,10]],100,1200]],
    treasure:[['@squirrel',50,[[50,56]],0,0],['forest-nut',20,[[50,40],[15,70]],200,800],['forest-nut',20,[[50,40],[85,70]],500,800]],
    hide:[['moss-cushion',30,[[25,74]],0,0],['moss-cushion',30,[[75,74]],0,0],['@squirrel',50,[[0,56],[25,30],[50,56],[75,30],[96,50]],0,1700]],
  };
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(card,game){
    const scene=scenes[game];if(!scene||card.querySelector('.ending-stage'))return;
    const stage=h('div',{class:'ending-stage','aria-hidden':'true','data-ending':game});
    for(const [pic,size,path,delay,duration,flip] of scene){
      const sprite=h('span',{class:'ending-sprite',style:{height:size+'%',width:'auto'}},pic.startsWith('@')?FK.friendsArt.portrait(pic.slice(1)):FK.visual.art(pic));
      const at=([x,y])=>'translate('+x+'cqw,'+y+'cqh) translate(-50%,-50%)'+(flip?' scaleX(-1)':'');
      sprite.style.transform=at(path.at(-1));stage.append(sprite);
      if(path.length>1&&!still()&&sprite.animate)sprite.animate(path.map(p=>({transform:at(p)})),{duration,delay,easing:'ease-in-out',fill:'backwards'});
    }
    card.prepend(stage);
  }
  // The shared celebration card appears in the puzzle screen; the scene joins it.
  const watch=new MutationObserver(records=>{
    for(const r of records)for(const node of r.addedNodes){
      if(!(node instanceof HTMLElement)||!node.classList.contains('puzzle-completion'))continue;
      const game=node.closest('.screen-puzzle')?.dataset.game;if(game)try{play(node,game);}catch{}
    }
  });
  function start(){const screen=document.querySelector('.screen-puzzle');if(screen)watch.observe(screen,{childList:true,subtree:true});else setTimeout(start,500);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  FK.puzzleEndings={scenes,play};
})();
