// Art space is 600 units wide. Each path below follows a feature in its own painting.
const journeyMotion=(()=>{
  const canvas=document.querySelector('#motion'),c=canvas.getContext('2d')
  const {PI,sin,cos}=Math, tau=2*PI
  const ink='#232e39',blue='#36465a',sun='#ffd794',paper='#fff0d1',skin='#cc8154'
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>clamp(x)**2*(3-2*clamp(x))
  function at(x,y,size,fn,angle=0){
    c.save()
    c.translate(x,y);c.rotate(angle);c.scale(size,Math.abs(size))
    fn()
    c.restore()
  }
  function stroke(color,w,...p){
    c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function fill(color,path){
    c.fillStyle=color;c.fill(new Path2D(path))
  }
  function ellipse(x,y,w,h,color,rotation=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,rotation,0,tau);c.fill()
  }
  function shade(x,y,dx,dy,...colors){
    const grad=c.createLinearGradient(x,y,dx,dy)
    colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color))
    return grad
  }
  function shadow(x,y,w){
    at(x,y,1,()=>{
      c.scale(w,w*.095)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,'#271f25a8');g.addColorStop(1,'#291f2600')
      ellipse(0,0,1,1,g)
    })
  }
  function head(x,y,helmet=false){
    at(x,y,1,()=>{
      fill(skin,'M-5 -3 L5 -5 6 0 8 2 6 3 5 7 1 7 0 12 -5 9 Z')
      fill(sun,'M4 -4 L6 -2 6 0 8 2 5 2Z')
      fill('#2a2429','M-6 6 Q-8 1 -7 -2 L-9 -1 Q-7 -7 -3 -7 L-5 -9 1 -8 Q7 -9 8 -2 L5 -4 2 1 1 -1 -1 4 -3 1 -3 6Z')
      stroke('#996244',1,-6,-5,-2,-7,3,-7)
      if(helmet){
        fill('#ae4128','M-10 0 Q-9 -13 4 -9 Q10 -7 10 -3 L4 -3 -2 0Z')
        stroke(sun,1,-6,-7,0,-9,5,-8)
        stroke(ink,2,1,0,7,0)
        stroke(ink,1,-4,1,2,7)
      }
    })
  }
  function jacket(color,helmet=false){
    head(3,-39,helmet)
    fill(shade(-12,0,12,-6,ink,color,color,sun),'M-10 1 L-8 -10 -10 -24 Q-9 -32 1 -32 L5 -30 10 -22 8 -10 11 1 Q-1 4 -10 1Z')
    fill('#43293655','M-9 -15 L4 -9 -6 -10 2 -6 -9 -3Z')
    stroke(sun,1,2,-31,6,-29,9,-23)
  }
  function leg(kx,ky,fx,fy,near,shorts=false){
    const fabric=near?blue:ink
    stroke(shorts?skin:fabric,5.6,kx,ky,fx,fy)
    stroke(shorts?skin:fabric,7,0,0,kx,ky)
    stroke(fabric,10,0,0,kx*.7,ky*.7)
    stroke(near?'#a88f75':'#626875',1,4,1,kx+3,ky-1)
    if(!shorts)stroke(fabric,7,kx,ky,fx,fy-4)
    stroke('#362d2b',5,fx-1,fy,fx+7,fy+1)
    stroke(paper,1.8,fx-2,fy+2,fx+8,fy+3)
  }
  function walk(phase){
    const hip=49+1.8*cos(2*phase)
    shadow(3,0,28)
    at(0,-hip,1,()=>{
      const color='#ac4d2e'
      for(const side of [-1,1]){
        const dx=side*sin(phase)*19,lift=Math.max(0,side*cos(phase))*11
        leg(dx*.47+lift*.92,22-lift*.45,dx,hip-3-lift,side===1)
        if(side<0)stroke(color,6,2,-25,-dx*.6,-6,-dx+6,3)
      }
      jacket(color)
      fill('#2a3e43','M-6 -29 Q-22 -31 -20 -5 L-10 -2 -6 -7Z')
      stroke('#8b7961',2,-18,-19,-18,-10,-13,-10)
      stroke(ink,2,-11,-26,-2,-30,6,-17)
      const swing=-sin(phase)*15
      stroke(skin,5,swing*.5,-11,swing+5,4)
      stroke(color,7,0,-25,swing*.5,-11,swing+4,0)
      stroke('#ffda984d',1,1,-26,swing*.5+3,-12)
    })
  }
  function opacity(a,draw){
    c.save();c.globalAlpha*=clamp(a);draw();c.restore()
  }
  // Racket contact coordinates, joints and paths are in original painting pixels.
  const courts={
    comeback:{
      clean:new Image(),src:'/singles.png',hits:[.10,.353,.59,.83],
      players:[
        {
          shoulder:[298,527],elbow:[321,562],wrist:[368,591],contact:[469,597],
          upper:new Path2D('M284 517Q292 503 307 516L319 541 330 560 317 569 303 548 296 552Z'),
          lower:new Path2D('M313 560L321 553 333 558 355 574 369 581 363 593 351 587 323 574 316 569Z'),
          grip:new Path2D('M361 581L378 585 385 591 442 595Q446 574 472 578Q499 580 497 600Q495 621 463 617Q442 614 441 598L386 597 379 602 357 596Z')
        },{
          overhead:true,
          shoulder:[1268,481],elbow:[1239,439],wrist:[1217,397],contact:[1182,323],
          upper:new Path2D('M1285 480L1261 458 1243 430 1233 438 1253 475 1250 483 1262 498Z'),
          lower:new Path2D('M1246 440L1226 398 1215 403 1233 443 1240 449Z'),
          grip:new Path2D('M1226 405L1222 393 1214 382 1208 377 1207 396 1216 409Z')
        }
      ]
    },
    pickleball:{
      clean:new Image(),src:'/doubles.png',hits:[.12,.31,.49,.67],
      players:[
        {
          shoulder:[253,584],elbow:[278,611],wrist:[316,627],contact:[351,623],
          upper:new Path2D('M239 581Q249 559 267 579L273 593 284 607 273 616 259 598 253 602Z'),
          lower:new Path2D('M272 611L279 603 312 620 319 624 313 633 276 616Z'),
          grip:new Path2D('M306 622L318 620 327 622 336 610 359 607Q372 607 371 626L367 635 341 640 327 629 310 636Z')
        },{
          shoulder:[1399,586],elbow:[1372,611],wrist:[1336,629],contact:[1303,626],
          upper:new Path2D('M1412 582Q1395 562 1383 582L1376 596 1365 608 1377 617 1392 602 1399 606Z'),
          lower:new Path2D('M1379 611L1371 603 1354 615 1334 622 1338 633 1368 622Z'),
          grip:new Path2D('M1347 623L1333 621 1325 624 1316 614 1293 611Q1283 614 1285 634L1290 640 1313 642 1326 632 1342 637Z')
        }
      ]
    }
  }

  function pivot([x,y],angle){
    c.translate(x,y)
    c.rotate(angle)
    c.translate(-x,-y)
  }

  function strokePlayer(player,side,dt,court,art){
    const {shoulder,elbow,wrist,upper,lower,grip,overhead}=player
    // Separate the upper arm, forearm and grip so the wrist can trail the elbow.
    if(!player.cutout){
      const mask=new Path2D()
      const exposed=new Path2D()
      if(overhead)exposed.rect(1160,280,56,110)
      for(const part of [lower,grip])exposed.addPath(part)
      for(const x of [-3,0,3])for(const y of [-3,0,3]){
        mask.addPath(exposed,new DOMMatrix().translate(x,y))
      }
      mask.addPath(upper)
      if(court===courts.comeback&&!overhead)mask.rect(338,563,186,60)
      player.cutout=mask
    }
    c.save()
    c.clip(player.cutout)
    c.drawImage(court.clean,0,0,1672,941)
    c.restore()
    function layer(path){
      c.save()
      c.clip(path)
      c.drawImage(art,0,0,1672,941)
      c.restore()
    }
    // All joints pass through the painted pose at the instant of contact.
    const ready=1-ease((dt+.85)/.56)
    const finish=ease((dt-.21)/.58)
    // Accelerate into contact and decelerate through the follow-through.
    const load=1-clamp(1+dt/.19)**2
    const release=1-(1-clamp(dt/.21))**2
    c.save()
    if(overhead){
      pivot(shoulder,-1.73*ready+.24*load-1.12*release-.37*finish)
      layer(upper)
      pivot(elbow,.32*load-.45*release+.37*finish)
      layer(lower)
      pivot(wrist,.48*load-.61*release+.98*finish)
      layer(grip)
      // Edge-on strings turn with the wrist as he brings the racket down.
      stroke(ink,2.3,1214,388,1190,342)
      at(1182,323,1,()=>{
        ellipse(0,0,12,23,'#ffedbf33')
        c.strokeStyle='#563b27';c.lineWidth=2;c.stroke()
        for(let j=-8;j<=8;j+=4)stroke('#fff5ca99',.85,j,-16,j,16)
        for(let j=-16;j<=16;j+=4)stroke('#fff5ca99',.85,-8,j,8,j)
      },-.44)
    }else{
      const drive=court===courts.pickleball
      const backswing=load*(1-ready),follow=release*(1-finish)
      const settle=ready+finish
      pivot(shoulder,side*((drive ? .62:.29)*backswing-.48*follow-.08*settle))
      layer(upper)
      pivot(elbow,side*(-.11*backswing-(drive ? .72:.29)*follow-.24*settle))
      layer(lower)
      pivot(wrist,side*(.26*backswing-.19*follow-.12*settle))
      layer(grip)
    }
    c.restore()
  }

  function rally(t,pickle){
    const court=pickle?courts.pickleball:courts.comeback
    const {hits,players}=court
    if(!court.clean.naturalWidth)return
    const art=canvas.parentNode.querySelector('.art')
    at(0,0,600/1672,()=>{
      players.forEach((player,i)=>{
        const hit=t<(hits[i]+hits[i+2])/2?hits[i]:hits[i+2]
        strokePlayer(player,i?-1:1,(t-hit)*scene.duration/1000,court,art)
      })
      const [left,right]=players.map(p=>p.contact)
      const floor=pickle?758:744
      const i=hits.findLastIndex(time=>time<=t)
      const last=i===hits.length-1
      const [a,b]=i%2?[right,left]:[left,right]
      const u=i<0 ? .5+.5*t/hits[0]:(t-hits[i])/((hits[i+1]??1)-hits[i])
      let x,y,angle
      if(pickle){
        // Drive to the opposite backcourt, bounce, then meet the rising ball.
        const split=last ? .55:.69
        const flight=clamp(u/split),rise=clamp((u-split)/(1-split))
        const landing=last?603:a[0]+(b[0]-a[0])*.73
        x=a[0]+(landing-a[0])*flight
        y=a[1]+(floor-a[1])*flight-4*159*flight*(1-flight)
        if(last){
          x-=185*rise*(2-rise)
          const hop=clamp(rise/.56),skip=clamp((rise-.56)/.35)
          y-=4*(69*hop*(1-hop)+17*skip*(1-skip))
        }else{
          x+=(b[0]-landing)*rise
          y+=(b[1]-floor)*rise-4*33*rise*(1-rise)
        }
      }else{
        // Underhand lift, overhead return, second lift and a short drop.
        const p=last?clamp(u/.86):u
        const endX=last?709:b[0],endY=last?floor:b[1]
        const h=last?76:i%2?200:243
        const drag=p*(1.46-.46*p)
        x=a[0]+(endX-a[0])*drag
        y=a[1]+(endY-a[1])*p-4*h*p*(1-p)
        angle=Math.atan2(endY-a[1]-4*h*(1-2*p),(endX-a[0])*(1.46-.92*p))
        if(last){
          const settle=clamp((u-.86)/.14)
          x-=16*settle
          y-=16*settle*(1-settle)
          angle+=(PI-angle)*ease(settle)
        }
      }
      opacity(.18+.64*clamp((y-floor+138)/138),()=>shadow(x,floor+9,20))
      if(pickle){
        ellipse(x,y,9,9,shade(x-5,y-7,x+5,y+9,'#fffbc2','#fbe646','#b78217'))
        for(const [dx,dy] of [[-4,-3],[2,-4],[5,2],[-2,3]])ellipse(x+dx,y+dy,1.35,1.6,'#795416ac')
      }else at(x,y,1,()=>{
        c.shadowColor='#6c4025';c.shadowBlur=2
        fill('#fff7df','M0 -3L-18 -9Q-22 0 -18 9L0 3Z')
        c.shadowBlur=0
        for(const dy of [-7,-2,3,7])stroke('#c3997280',1,-18,dy,0,0)
        stroke(ink,2,-2,-3,-2,3)
        ellipse(2,0,4,3.7,paper)
      },angle)
    })
  }

  // Keep the silhouettes and brushwork of the original paintings. The clean
  // landscape is visible in the space each subject leaves behind.
  const snow=new Image()
  const luggage=new Image()
  async function prepare(id){
    const court=courts[id]
    if(court){
      if(!court.clean.src)court.clean.src=court.src
      await court.clean.decode().catch(()=>{})
      return
    }
    if(id==='bag-drop'){
      if(!luggage.src)luggage.src='/airport.png'
      await luggage.decode().catch(()=>{})
      return
    }
    if(id!=='skiing')return
    if(!snow.src)snow.src='/snow.png'
    await snow.decode().catch(()=>{})
  }
  const outlines={
    cabin:new Path2D('M1308 343Q1308 320 1319 318L1331 315 1345 320Q1357 338 1347 358L1318 362Q1311 361 1308 343Z'),
    red:new Path2D('M1124 584Q1123 576 1131 578L1133 584 1142 595 1140 599 1134 594 1130 605 1126 607 1115 618 1111 616 1118 602 1121 596 1123 590 1113 594 1111 592Z'),
    blue:new Path2D('M1242 535L1242 531 1247 531 1247 536 1251 542 1245 541 1240 549 1232 555 1230 553 1237 543 1237 540 1233 542 1234 539Z')
  }
  function painted(shape,x,y){
    if(!snow.naturalWidth)return
    c.save()
    c.translate(-x,-y)
    c.clip(outlines[shape])
    c.drawImage(snow,0,0,1672,941)
    c.restore()
  }
  function campus(t){
    // Follow the curved flagstones. At the arch the path bends back behind the jamb.
    const u=clamp(t/.81),v=ease((t-.81)/.19)
    const x=259+287*u-26*v, y=295-16*u-10*u**5-16*v
    c.save()
    if(v>0){
      c.clip(new Path2D('M529 178H585V290H499V262H531Z'))
    }
    at(x,y,.53-.105*u-.095*v,()=>{
      if(v>.05)c.scale(-.83,1)
      walk(tau*(7.7*u+.96*v))
    })
    c.restore()
    // Warm light remains at the threshold after the student goes inside.
    const glow=c.createRadialGradient(540,248,1,540,248,23)
    glow.addColorStop(0,'#ffc15980');glow.addColorStop(1,'#ffd57f00')
    opacity(v,()=>ellipse(540,248,24,24,glow))
  }
  function quiet(t){
    const x=560,y=222
    // Let the coffee cool. Steam dissipates without resetting the painting.
    for(let j=0;j<4;j++){
      const p=clamp((t-.13*j)/.54)
      opacity(.13*sin(p*PI),()=>{
        const dx=x+sin(p*5+j)*2.5,dy=y-p*35
        c.beginPath();c.moveTo(dx,dy)
        c.bezierCurveTo(dx+8,dy-6,dx-7,dy-9,dx,dy-14)
        c.strokeStyle=paper;c.lineWidth=1+p*1.8;c.stroke()
      })
    }
    const light=c.createRadialGradient(450,238,2,450,238,104)
    light.addColorStop(0,'#ffdd9950');light.addColorStop(1,'#ffdf9800')
    opacity(ease(t),()=>ellipse(450,238,105,105,light))
  }
  function mountain(t){
    at(0,0,600/1672,()=>{
      // Interpolate along the actual cable rather than moving horizontally.
      for(const [start,end] of [[981,1160],[1168,1378]]){
        const x=start+(end-start)*(1-(1-t)**1.2), y=467-(x-965)*.476
        at(x,y,.52+(x-965)*.00127,()=>{
          stroke(ink,3,-8,3,8,-4)
          stroke(ink,3,0,0,3,14,0,24)
          painted('cabin',1331,300)
        })
      }
      for(const [color,delay,startX,startY,endX,endY] of [
        ['red',0,1322,525,779,727],['blue',.135,1365,505,944,709]
      ]){
        const u=ease((t-delay)/.86)
        const x=startX+(endX-startX)*u, y=startY+(endY-startY)*u+10*sin(4*PI*u)
        // Clip each run against the line of foreground spruces.
        c.save()
        c.clip(color==='red'
          ?new Path2D('M0 0H1672V900H1070L1055 718 1027 703 988 652 975 702 945 673 930 692 900 678 881 692 855 660 835 649 819 604 798 659 0 690Z')
          :new Path2D('M0 0H1672V900H1060L1052 699 1036 676 1023 685 1010 670 997 644 990 630 982 669 0 652Z'))
        at(x,y,(color==='red'?.75:1.05)+u*.42,()=>{
          ellipse(18,-2,33,2.3,'#667eac66',-.08)
          stroke(ink,1.75,-13,4,-8,5,17,-6)
          if(color==='blue')stroke('#574835',1,4,-15,-5,-2)
          else stroke('#725749',1,1,-24,-9,-5)
          painted(color,color==='red'?1114:1232,color==='red'?618:555)
          for(let j=0;j<17;j++)ellipse(9+j*1.4,-3-j*(.35+.31*sin(70*u+j)),1.2,1,'#fffcf2bf')
        },.14*sin(u*4*PI))
        c.restore()
      }
    })
  }

  // Trace the original case, including its tag and wheels, in artwork pixels.
  const suitcase=new Path2D(
    'M1009 554Q1010 538 1027 536L1105 523Q1108 511 1120 511L1132 505Q1163 497 1173 517L1185 516 1187 519 1200 519 1227 525Q1235 528 1235 546L1235 672 1230 678Q1244 679 1234 696Q1224 703 1219 692L1108 729Q1105 751 1087 747Q1079 746 1078 731L1032 724Q1029 742 1014 734Q1009 729 1014 714L1008 707Z')
  const opening=new Path2D('M1098 640V468Q1098 455 1110 455L1278 459Q1290 459 1290 473V651Z')
  function convey(progress){
    if(!luggage.naturalWidth||progress>=1)return
    const travel=ease(progress)
    const lift=ease(progress/.34),close=ease((progress-.76)/.24)
    const background=canvas.parentNode.querySelector('.art')
    function curtain(amount){
      c.save()
      c.clip(opening)
      c.translate(0,-174*amount)
      c.clip(opening)
      c.drawImage(background,1098,454,192,198,1098,454,192,198)
      c.restore()
    }
    if(lift>0){
      c.fillStyle='#151114'
      c.fill(opening)
      curtain(lift)
    }
    c.save()
    // The near edge follows the belt towards its vanishing point. The right
    // jamb hides the leading edge as it passes into the machine.
    c.clip(new Path2D('M900 460H1289V678L1125 776H900Z'))
    c.translate(1009+175*travel,735-111*travel)
    c.scale(1-.32*travel,1-.32*travel)
    c.translate(-1009,-735)
    opacity(1-ease((progress-.65)/.25),()=>{
      for(let i=0;i<9;i++)ellipse(1114,719,130+i*2,23+i,'#180f1120',-.23)
    })
    c.clip(suitcase)
    c.drawImage(luggage,1004,498,240,256,1004,498,240,256)
    const shade=c.createLinearGradient(1010,0,1238,0)
    shade.addColorStop(0,'#140d1300')
    shade.addColorStop(1,'#140d13c9')
    opacity(lift,()=>{c.fillStyle=shade;c.fill(suitcase)})
    opacity(ease((progress-.56)/.38)*.94,()=>{c.fillStyle='#140e14';c.fill(suitcase)})
    c.restore()
    if(close>0)curtain(1-close)
  }
  function bagDrop(progress){
    // Work in the airport painting's pixel coordinates.
    at(0,0,600/1672,()=>{
      const t=clamp(progress/.6)
      convey(clamp((progress-.62)/.38))
      const scan=ease((t-.16)/.42)
      const accepted=ease((t-.6)/.14)
      const mint='#adffda'
      opacity(sin(PI*scan),()=>{
        const x=1140+15*scan,y=523+39*scan
        c.shadowBlur=7
        c.shadowColor='#ff4023'
        stroke('#ff5733',4,x-15,y+3,x+15,y-3)
        stroke('#ffedc2',1.5,x-15,y+3,x+15,y-3)
      })
      // Match the slant of the kiosk glass and let its texture show through.
      c.transform(1,0,-.14,1,1402,410)
      c.textAlign='center'
      c.font='600 17px "Segoe UI", sans-serif'
      c.fillStyle='#fff7dd'
      opacity(ease(t/.13)*(1-accepted),()=>{
        for(let i=0;i<19;i++){
          const x=-35+4*i
          stroke('#fff8de',1+(i*7%3),x,-37,x,5)
        }
        stroke(mint,3,-43,-39+46*scan,43,-39+46*scan)
        c.fillText('Reading tag',0,40)
      })
      opacity(accepted,()=>{
        c.beginPath()
        c.arc(0,-15,31,-PI/2,tau*accepted-PI/2)
        c.lineWidth=3;c.strokeStyle=mint;c.stroke()
        const a=ease((t-.72)/.09),b=ease((t-.81)/.14)
        stroke(mint,5,-15,-15,-15+11*a,-15+11*a,-15+11*a+20*b,-15+11*a-23*b)
        c.fillText('Bag accepted',0,45)
      })
    })
  }
  function sunrise(t){
    // Light spreads from the painted sun as birds cross the pass.
    const dawn=ease(t)
    opacity(.22*(1-dawn),()=>{c.fillStyle='#132c53';c.fillRect(0,0,600,338)})
    const glow=c.createRadialGradient(264,119,4,264,119,92)
    glow.addColorStop(0,'#fffac296')
    glow.addColorStop(.46,'#ffbb4644')
    glow.addColorStop(1,'#ffac3500')
    opacity(dawn,()=>ellipse(264,119,92,92,glow))
    for(let i=0;i<2;i++){
      const offset=i*(1-ease((t-.24)/.36))
      const x=260+187*t-12*i-25*offset
      const y=119-31*t-9*sin(PI*t)+5*i-32*offset
      const wing=sin(t*37+i*1.7)*1.8
      opacity(.62*ease((t-.24*i)*6)*ease((1-t)*6),()=>{
        c.beginPath()
        c.moveTo(x-4,y-wing)
        c.quadraticCurveTo(x-2,y-1.6,x,y)
        c.quadraticCurveTo(x+2,y-1.6,x+4,y-wing)
        c.strokeStyle=ink;c.lineWidth=.68;c.stroke()
      })
    }
  }
  const scenes={
    university:{duration:7400,draw:campus},
    notebook:{duration:6000,draw:quiet},
    'bag-drop':{duration:7600,draw:bagDrop},
    comeback:{duration:7900,draw:t=>rally(t,false)},
    skiing:{duration:8600,draw:mountain},
    next:{duration:9800,draw:sunrise},
    pickleball:{duration:5750,draw:t=>rally(t,true)}
  }
  let scene=null,elapsed=0,previous=0,frame
  function drawFrame(){
    const ratio=Math.min(devicePixelRatio,2),w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const img=canvas.parentNode.querySelector('.art')
    // Match object-fit:cover and the artwork's object-position, also on ultrawide screens.
    const artHeight=600*img.naturalHeight/img.naturalWidth
    const scale=getComputedStyle(img).objectFit==='contain'
      ?Math.min(img.clientWidth*ratio/600,img.clientHeight*ratio/artHeight)
      :Math.max(w/600,h/artHeight)
    const [left,top]=getComputedStyle(img).objectPosition.split(' ').map(value=>parseFloat(value)/100)
    c.resetTransform()
    c.clearRect(0,0,w,h)
    c.setTransform(scale,0,0,scale,(w-600*scale)*left,(h-artHeight*scale)*top)
    c.lineCap='round';c.lineJoin='round'
    scene.draw(elapsed/scene.duration)
  }
  function tick(ms){
    if(!previous)previous=ms
    if(ms-previous>=1000/36){
      elapsed=Math.min(elapsed+Math.min(100,ms-previous),scene.duration)
      previous=ms
      drawFrame()
      if(elapsed===scene.duration){
        canvas.dispatchEvent(new Event('settled'))
        return
      }
    }
    frame=requestAnimationFrame(tick)
  }
  function update(id,running,finished,restart){
    cancelAnimationFrame(frame)
    if(scenes[id]!==scene||restart)elapsed=0
    scene=scenes[id]
    previous=0
    canvas.hidden=!scene
    if(!scene)return
    if(finished)elapsed=scene.duration
    document.querySelector('section.active').append(canvas)
    drawFrame()
    if(running&&!finished)frame=requestAnimationFrame(tick)
  }
  window.addEventListener('resize',()=>{if(scene)drawFrame()})
  return {update,prepare}
})()
