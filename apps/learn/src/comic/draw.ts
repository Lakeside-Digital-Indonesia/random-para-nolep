export const names = ["Biasa", "Senang", "Bingung", "Kaget", "Ngantuk", "Tidur"] as const;
export type Mood = typeof names[number];
export type Cat = "Raka" | "Dini";
type Pose = { tilt:number; y:number; ear:number; open:number; pupil:number; gaze:number;
  brow:number; mouth:number; smile:number; left:number; right:number; tail:number; blush:number; sleep:number; surprise:number; puzzled:number; joy:number };
export const poses:Record<Mood,Pose> = {
  Biasa:   {tilt:0, y:0, ear:0, open:.86, pupil:1, gaze:2, brow:0, mouth:0, smile:1, left:0, right:0, tail:0, blush:.45, sleep:0, surprise:0, puzzled:0, joy:0},
  Senang:  {tilt:-.08, y:-6, ear:.09, open:0, pupil:1, gaze:0, brow:0, mouth:21, smile:1, left:1, right:.8, tail:-.24, blush:1, sleep:0, surprise:0, puzzled:0, joy:1},
  Bingung: {tilt:.22, y:3, ear:.3, open:.74, pupil:.8, gaze:-7, brow:1, mouth:4, smile:-.7, left:0, right:.53, tail:.17, blush:.25, sleep:0, surprise:0, puzzled:1, joy:0},
  Kaget:   {tilt:0, y:-9, ear:-.08, open:1.19, pupil:.48, gaze:0, brow:-1, mouth:23, smile:0, left:.65, right:.65, tail:-.32, blush:0, sleep:0, surprise:1, puzzled:0, joy:0},
  Ngantuk: {tilt:-.12, y:8, ear:.36, open:0, pupil:1, gaze:0, brow:0, mouth:27, smile:.1, left:.62, right:0, tail:.2, blush:.8, sleep:.55, surprise:0, puzzled:0, joy:0},
  Tidur:   {tilt:-.14, y:19, ear:.42, open:0, pupil:1, gaze:0, brow:0, mouth:0, smile:-.1, left:.23, right:.23, tail:.35, blush:.6, sleep:1, surprise:0, puzzled:0, joy:0},
};

export function interpolate(from:Pose, to:Pose, progress:number):Pose {
  const t = Math.min(1,Math.max(0,progress));
  if (t === 1) return to;
  const p = {...from};
  const ease = t*t*(3-2*t);
  for (const key of Object.keys(p) as (keyof Pose)[]) p[key] += (to[key]-from[key])*ease;
  p.y -= 6*Math.sin(Math.PI*t);
  return p;
}

// Fixed paths are shared across the portraits. Variable curves never enter the cache.
const paths = new Map<string,Path2D>();
function path(d:string) {
  let shape = paths.get(d);
  if (!shape) { shape = new Path2D(d); paths.set(d,shape); }
  return shape;
}
type Texture = "full" | "light" | "off";
/** Ink and paper, so this file only draws and never asks the page for a colour. */
export type Inks = {ink:string; paper:string};
const tones = new Map<string,CanvasPattern>();
function screen(c:CanvasRenderingContext2D,texture:Texture,ink:string,paper:string) {
  if (texture === "off") return paper;
  const key = `${texture} ${ink} ${paper}`;
  if (!tones.has(key)) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 8;
    const pen = tile.getContext("2d")!;
    pen.fillStyle = paper; pen.fillRect(0,0,8,8);
    pen.fillStyle = ink;
    for (const x of [2,6]) { pen.beginPath(); pen.arc(x,x,texture === "full" ? 1.55 : .95,0,Math.PI*2); pen.fill(); }
    tones.set(key,c.createPattern(tile,"repeat")!);
  }
  return tones.get(key)!;
}

export function draw(c:CanvasRenderingContext2D,cat:Cat,p:Pose,texture:Texture,{ink,paper}:Inks,mini=false) {
  const dini = cat === "Dini";
  const tone = screen(c,texture,ink,paper);
  type Fill = string | CanvasPattern;
  c.resetTransform();
  c.clearRect(0,0,c.canvas.width,c.canvas.height);
  const scale = c.canvas.width/(mini ? 248 : 320);
  c.scale(scale,scale);
  c.translate(mini ? 124 : 160,mini ? 123 : 136);
  c.lineJoin = c.lineCap = "round";
  function paint(shape:Path2D,fill:Fill|null=paper,width=4,color=ink) {
    if (fill) { c.fillStyle=fill; c.fill(shape); }
    if (width) { c.lineWidth=width; c.strokeStyle=color; c.stroke(shape); }
  }
  const mark = (d:string,fill:Fill|null=paper,width=4,color=ink) => paint(path(d),fill,width,color);
  function oval(x:number,y:number,rx:number,ry:number,fill:Fill,width=0,color=ink) {
    const shape = new Path2D();
    shape.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    paint(shape,fill,width,color);
  }
  function at(x:number,y:number,angle:number,fn:()=>void,mirror=1) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(mirror,1); fn(); c.restore();
  }
  const sides = [-1,1];
  function tail() {
    at(dini?-52:52,151,dini?-p.tail:p.tail,()=>{
      mark("M-6 15 Q38 16 43 -26 C48 -65 22 -74 46 -94 C72 -111 90 -81 82 -43 Q70 22 16 36Z",dini?ink:paper,5);
      mark("M38 -70 Q55 -80 84 -60 L84 -76 Q68 -89 39 -84Z M43 -46 Q65 -57 80 -38 L76 -28 Q59 -43 44 -35Z",dini?paper:ink,0);
    },dini?-1:1);
  }
  function body() {
    mark("M-70 194 L-67 135 Q-78 129 -67 110 Q-75 88 -46 75 Q0 62 46 75 Q75 88 67 110 Q78 129 67 135 L70 194Z",dini?paper:ink,5);
    if (dini) {
      mark("M-65 90 L0 129 65 90 46 74 -51 72Z",ink);
      mark("M-55 88 L0 121 55 88",null,2,paper);
      mark("M0 124 Q-46 96 -34 148 L-7 136 -22 173 0 157 22 173 7 136 34 148 Q46 96 0 124Z",tone,3);
      oval(0,129,9,9,ink);
    } else {
      mark("M-65 94 Q-63 127 12 126 M65 96 Q62 112 34 117 M-23 126 L-26 158 M23 126 L26 158",null,3,paper);
      mark("M4 130 L-10 151 1 150 -5 168 13 144 2 145Z",paper,0);
      for (const s of sides) oval(s*24,157,3,6,paper);
    }
  }
  function ear(s:number) {
    at(57*s,-51,s*p.ear,()=>{
      mark("M-38 -19 Q-10 -61 19 -68 Q31 -70 31 -8 L28 23Z",dini?ink:paper,5);
      mark("M-19 -17 Q1 -44 16 -52 Q23 -38 18 -2Z",tone,3);
      mark("M-14 -12 L4 -37 3 -22 13 -29 12 -14 20 -17 13 0Z",paper,1.8);
    },s);
  }
  function eye(s:number) {
    at(38*s,6,(-.06+.1*p.sleep)*s,()=>{
      const height=26*p.open;
      if (height > 1) {
        oval(0,0,21,height,paper,2.6);
        c.save(); c.beginPath(); c.ellipse(0,0,21,height,0,0,Math.PI*2); c.clip();
        const x=p.gaze*s*(dini?-1:1), r=p.pupil;
        oval(x,0,18*r,24*r,ink);
        oval(x,9*r,13*r,11*r,tone);
        oval(x,-2*r,9*r,18*r,ink);
        oval(x-7*s*r,-10*r,6*r,7*r,paper);
        oval(x+8*s*r,5*r,3*r,3*r,paper);
        oval(x-4*s*r,15*r,2*r,2*r,paper);
        c.restore();
      }
      const y=-height-10*p.smile*(1-Math.min(1,p.open*2))+12*p.sleep;
      const lid = new Path2D();
      lid.moveTo(-22,1); lid.bezierCurveTo(-19,y*1.42-4,13,y*1.47-7,27,-4);
      lid.lineTo(21,3); lid.bezierCurveTo(13,y*1.35,-13,y*1.35,-22,1);
      paint(lid,ink,1.5);
      if(dini) mark("M17 -4 L29 -15 24 -2 31 -6 22 4Z",ink,0);
      at(0,-33-Math.abs(p.brow)*5+10*p.sleep,p.brow*.38*s-.19*p.sleep,()=>mark("M-15 1 Q0 -9 16 -2 Q0 -5 -15 4Z",ink,1));
    },s);
  }
  function mouth() {
    mark("M-5 19 Q0 16 5 19 Q0 26 -5 19Z",ink,1);
    const h=p.mouth, w=7+8*Math.max(0,p.smile), bend=6*p.smile;
    const m=new Path2D();
    m.moveTo(-w,31-bend*.5); m.quadraticCurveTo(-w*.5,31+bend,0,29);
    m.quadraticCurveTo(w*.5,31+bend,w,31-bend*.5);
    if (h>1) {
      m.bezierCurveTo(w,31+h*1.4,-w,31+h*1.4,-w,31-bend*.5);
      paint(m,ink,2);
      c.save(); c.clip(m); oval(0,31+h,w*.85,h*.55,paper); c.restore();
    } else paint(m,null,3);
  }
  function head() {
    at(0,p.y,p.tilt*(dini?-1:1),()=>{
      for(const s of sides) ear(s);
      mark("M-92 -5 C-94 -62 -55 -80 -7 -79 L-21 -91 Q4 -90 18 -77 L16 -85 Q82 -75 92 -5 L100 11 91 10 101 29 88 26 Q83 73 0 76 Q-83 73 -88 26 L-101 29 -91 10 -100 11Z",paper,5);
      if(dini) {
        mark("M-91 -5 C-94 -62 -55 -80 -7 -79 L-21 -91 Q4 -90 18 -77 L16 -85 Q82 -75 92 -5 L88 20 Q65 9 64 -39 Q27 -38 12 -63 Q5 -33 -28 -28 L-17 -45 Q-42 -30 -68 -34 Q-64 -6 -87 14Z",ink,2);
        mark("M-53 -60 Q-34 -72 -3 -69 L-15 -64 -10 -61 -30 -62 -26 -65Z M35 -63 L57 -54 46 -55Z",paper,0);
        at(67,-59,.23,()=>{
          mark("M0 0 Q-39 -39 -33 14 Q-28 23 0 5 Q36 28 34 -10 Q34 -30 0 0Z",paper,4);
          mark("M-19 -4 L0 2 20 -6 13 5 0 3 -12 6Z",ink,0); oval(0,1,9,10,tone,3);
        });
      } else {
        mark("M-36 -72 L-26 -46 -17 -76 -5 -78 4 -39 15 -77 27 -74 30 -47 42 -69 Q6 -83 -36 -72Z",ink,0);
        for(const s of sides) at(91*s,0,-.1*s,()=>{
          mark("M-12 -37 Q16 -44 19 -13 L19 12 Q18 37 -11 34Z",ink,4);
          oval(3,0,12,27,paper,2); oval(4,0,9,23,ink);
          mark("M7 -15 L-2 2 4 1 1 15 11 -4 5 -3Z",paper,0);
        },s);
      }
      for(const s of sides) {
        eye(s);
        at(56*s,33,0,()=>{
          oval(0,0,15*p.blush,7*p.blush,tone);
          mark("M-9 5 L-5 -4 M-2 5 L2 -4 M5 5 L9 -4",null,1.4);
          mark("M11 -8 L38 -15 16 -5Z M12 1 L42 6 13 4Z",ink,0);
        },s);
      }
      mouth();
    });
  }
  function paw(s:number,lift:number) {
    const x=s*(48+46*lift), y=145-126*lift;
    at(x,y,s*(.25+lift*.22),()=>{
      const length = 43+36*lift;
      const sleeve = new Path2D();
      sleeve.moveTo(-21,8);
      sleeve.quadraticCurveTo(-36,length*.55,-22,length);
      sleeve.quadraticCurveTo(0,length+18,23,length);
      sleeve.quadraticCurveTo(34,length*.6,20,8);
      sleeve.closePath();
      paint(sleeve,dini?tone:ink,4);
      mark("M-25 14 L25 14 23 28 -23 28Z",dini?ink:tone,3);
      mark("M-22 8 Q-32 -18 -17 -20 Q-8 -34 4 -23 Q20 -26 20 -13 Q35 0 18 13 Q-4 22 -22 8Z",paper,4);
      const pad = Math.max(0,Math.min(1,(lift-.26)*4));
      c.globalAlpha = pad;
      if(pad>0) {
        oval(0,2,10,7,ink);
        for(const x of [-12,0,12]) oval(x,x===0?-15:-10,4,5,ink);
      }
      c.globalAlpha=1-pad;
      mark("M-16 -20 L-13 -12 M4 -23 L4 -14",null,2);
    },s);
  }
  function accents() {
    // Ink marks grow with the pose, without a separate animation clock.
    function symbol(x:number,y:number,amount:number,d:string) {
      if(amount <= 0) return;
      at(x,y,0,()=>{
        c.scale(amount,amount);
        mark(d,ink,5,paper);
        mark(d,ink,1);
      });
    }
    const star="M0 -18 Q1 -2 12 0 Q1 2 0 18 Q-1 2 -12 0 Q-1 -2 0 -18Z";
    symbol(-126,-65,p.joy,star);
    symbol(122,-35,p.joy,star);
    symbol(135,-58,p.joy*.55,star);
    symbol(137,-72,p.puzzled,"M-14 -13 C-15 -37 23 -35 14 -11 Q12 -6 4 -2 L2 5 -4 4 Q-5 -6 3 -10 C13 -25 -8 -27 -6 -14Z M-4 11 Q4 8 3 18 L-5 18Z");
    symbol(122,-62,p.sleep,"M-12 -11 H10 L-4 6 H11 V12 H-14 L1 -6 H-12Z");
    symbol(141,-88,p.sleep*.72,"M-12 -11 H10 L-4 6 H11 V12 H-14 L1 -6 H-12Z");
    for(const s of sides) at(0,0,0,()=>symbol(112,-59,p.surprise,"M0 0 L16 -42 26 -36Z M5 9 L32 -14 37 -5Z"),s);
  }
  if(!mini) { tail(); body(); }
  head();
  if(!mini) { paw(-1,p.left); paw(1,p.right); accents(); }
}
