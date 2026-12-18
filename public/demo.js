(() => {
"use strict";
const $ = selector => document.querySelector(selector);
const images = [...document.querySelectorAll(".mosaic > img")];
const groups = [
  images.map(img => [img.getAttribute("src"), img.alt]),
  [
    ["images/1470252649378-9c29740c9fa8.jpg", "Sunlight streaming through mist over a meadow"],
    ["images/1500534623283-312aade485b7.jpg", "Sun just above a distant ridge"],
    ["images/1500534314209-a25ddb2bd429.jpg", "Layers of hills beneath a peach sky"],
    ["images/1506905925346-21bda4d32df4.jpg", "Sunlit peaks above a valley filled with clouds"]
  ],
  [
    ["images/1464822759023-fed622ff2c3b.jpg", "Evergreens and snowcapped mountains across a valley"],
    ["images/1469474968028-56623f02e42e.jpg", "A lone hiker on a rocky summit"],
    ["images/1470071459604-3b5ec3a7fe05.jpg", "A winding road below misty cliffs"],
    ["images/1472396961693-142e6e269027.jpg", "A granite peak rising above pine trees"]
  ]
];
const examples = [...document.querySelectorAll(".pages button")];
const albums = ["Lake weekend", "Evening walk", "Alpine trails"];
const chapters = [...document.querySelectorAll(".chapter")];
const stage = $("#results"), toggle = $("#demoToggle"), caption = $("#demoCaption");
const search = $(".sample"), typed = $("#typed"), submit = $("#demoSubmit");
const detail = $(".demoDetail"), reveal = $("#showFolder"), library = $(".demoLibrary");
const folder = $("#demoFolder"), destination = $("#demoCase"), ghost = $("#demoGhost");
const confirmMove = $(".demoConfirm"), move = $("#demoMove"), done = $(".demoDone");
const pointer = $("#demoPointer"), arrow = $("#demoPointer svg");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// An unsorted library dissolves into the matches, using only the site's sample files.
const unsorted = $(".mosaic").cloneNode(false);
const originals = [groups[2][1],groups[0][1],groups[1][0],groups[2][2]].map(([src]) => {
  const photo = new Image();
  photo.alt = "";
  photo.src = src;
  unsorted.append(photo);
  return photo;
});
$(".mosaic").after(unsorted);

// One playhead drives the captions, cursor and illustrations, including after a
// pause, an example change, a resize or a switch to the other chapter.
const second = 7.3, duration = 21.6;
const cues = [
  // Start time, caption and still frame for readers who prefer reduced motion.
  [0, "Describe what you remember.", 2.3],
  [3.5, "Double-click a matching photo.", 4.9],
  [5.65, "Check the file name and its location.", 6],
  [second, "Choose Show in folders.", 8.4],
  [9.5, "Drag the folder onto a case.", 12.7],
  [13.35, "Choose what to move from the whole folder.", 17.2],
  [18.5, "The photos and metadata moved together.", 19.7]
];
let example = 0, selection = 0, chapter = -1;
let time = 0, paused = reduced.matches;
let visible = false, prev, frame, points;

function photos(index) {
  example = index;
  const set = groups[index];
  images.forEach((img, i) => { [img.src, img.alt] = set[i]; });
  $(".demoShot").src = set[2][0];
  document.querySelectorAll(".demoGrid img").forEach((img, i) => img.src = set[[2, 3, 1][i]][0]);
  document.querySelectorAll("[data-album]").forEach(node => node.textContent = albums[index]);
  $("#demoFile").textContent = ["IMG_3502.jpg", "IMG_7910.jpg", "DSC_0482.jpg"][index];
  examples.forEach((button, i) => button.setAttribute("aria-pressed", i === index));
  stage.setAttribute("aria-label", "Demo. Search for " + examples[index].textContent +
    ", open a photo and choose Show in folders. Drag " + albums[index] +
    " to the Family trips case. Choose Move photos and metadata to include matching metadata from all subfolders. Tickets.pdf stays in place.");
}
async function choose(index) {
  const request = ++selection;
  try {
    await Promise.all(groups[index].map(([src]) => {
      const photo = new Image();
      photo.src = src;
      return photo.decode();
    }));
  } catch {
    if (request === selection) inform("Couldn’t load the photos. Try another example.");
    return;
  }
  if (request !== selection) return;
  photos(index);
  seek(paused ? 3.48 : 1.95);
}

const clamp = x => Math.max(0, Math.min(1, x));
function ease(t, a, b) {
  const x = clamp((t-a)/(b-a));
  return x*x*(3-2*x);
}
// Layout offsets, unlike bounding boxes, do not change as a panel scales in.
function center(node, x=.5, y=.5) {
  let left = node.offsetWidth*x, top = node.offsetHeight*y;
  for (let el=node; el && el!==stage; el=el.offsetParent) {
    left += el.offsetLeft;
    top += el.offsetTop;
  }
  return [left, top];
}
function measure() {
  const w = stage.clientWidth, h = stage.clientHeight;
  const shot = center(images[2], .56, .48);
  const choice = center(move, w<=380 ? .78 : .45, .81);
  shot[1] += parseFloat(getComputedStyle(images[2]).translate.split(" ")[1]) || 0;
  points = [
    [1.32, [w*.57, h*.81]], [2.4, center(submit,.54,.56)],
    [3.3, center(submit,.54,.56)], [4.78, shot], [5.7, shot],
    [7.35, [w*.55,h*.75]], [8.44, center(reveal,.7,.59)], [9.3, center(reveal,.7,.59)],
    [10.47, center(folder,.7,.55)], [11.05, center(folder,.7,.55)],
    [11.95, center(folder,1,.5)], [12.95, center(destination,.66,.57)],
    [13.5, center(destination,.66,.57)], [16.2, [w*.65,h*.42]],
    [17.65, choice], [18.7, choice]
  ];
  render();
}
function cursor(t) {
  const opacity = (ease(t,1.3,1.65)-ease(t,5.48,5.8)) +
    (ease(t,7.36,7.72)-ease(t,13.2,13.46)) + (ease(t,16.4,16.8)-ease(t,18.3,18.7));
  pointer.style.opacity = opacity;
  const drag = ease(t,10.75,11.06)-ease(t,12.9,13.18);
  ghost.style.visibility = drag ? "visible" : "hidden";
  destination.classList.toggle("receiving",t>=12.45 && t<13.45);
  if (!opacity) return;
  const index = points.findIndex(([when]) => when >= t);
  const [a,start] = points[Math.max(0,index-1)], [b,end] = points[index];
  const f = b===a ? 1 : ease(t,a,b);
  const x = start[0]+(end[0]-start[0])*f, y = start[1]+(end[1]-start[1])*f;
  pointer.style.transform = "translate("+(x-3)+"px,"+(y-3)+"px)";
  const duration = start => start===4.87 ? .22 : .42;
  const click = [2.66,4.87,5.1,8.85,10.74,13.04,18].find(t0 => t>=t0 && t<t0+duration(t0));
  const p = click ? (t-click)/duration(click) : 1;
  pointer.style.setProperty("--pulse",1-p);
  pointer.style.setProperty("--radius",.3+p);
  arrow.style.transform = "scale("+(1-.2*Math.sin(Math.PI*p))+")";
  if (drag) {
    ghost.style.opacity = drag;
    ghost.style.transform = "translate("+x+"px,"+y+"px) translate(-18%,-120%) rotate(-5deg) scale(.93)";
  }
}
function layer(el, amount) {
  const shown = amount > 0;
  el.style.visibility = shown ? "visible" : "hidden";
  if (!shown) return;
  el.style.opacity = amount;
  el.style.transform = "translateY("+(1-amount)*10+"px) scale("+(.96+.04*amount)+")";
}
function render() {
  const next = time<second ? 0 : 1;
  if (next!==chapter) {
    chapter = next;
    chapters.forEach((button,i) => {
      button.setAttribute("aria-pressed", i===chapter);
      button.style.setProperty("--played",0);
    });
  }
  const progress = chapter ? (time-second)/(duration-second) : time/second;
  chapters[chapter].style.setProperty("--played",reduced.matches ? 1 : progress);
  const [, label, still] = cues.findLast(([at]) => time >= at);
  if (caption.textContent !== label) caption.textContent = label;
  // With reduced motion, show stills. Playback is opt-in and advances by cuts.
  const t = reduced.matches ? still : time;
  const value = examples[example].textContent;
  const text = t>21 ? "" : value.slice(0,Math.floor(value.length*clamp((t-.18)/1.62)));
  if (text!==typed.textContent) typed.textContent = text;
  typed.classList.toggle("typing",(t<2.66 || t>21) && !reduced.matches);
  layer(search, 1-ease(t,3.55,4.05)+ease(t,21.22,duration));
  layer(detail, ease(t,5.27,5.77)-ease(t,9.12,9.48));
  layer(library, ease(t,9.23,9.66)-ease(t,13.27,13.62));
  layer(confirmMove, ease(t,13.37,13.76)-ease(t,18.26,18.6));
  layer(done, ease(t,18.41,18.82)-ease(t,21.06,21.42));
  const dim = ease(t,5.17,5.75)-ease(t,20.95,21.52);
  images.forEach((img,i) => {
    const beat = t-2.67-i*.085;
    const arrival = beat>0 && beat<.54 ? Math.sin(Math.PI*beat/.54) : 0;
    originals[i].style.opacity = reduced.matches ? 0 : 1-ease(beat,0,.54)+ease(t,21.05,duration);
    const selected = i===2 ? ease(t,4.35,4.84)-ease(t,5.24,5.72) : 0;
    img.style.opacity = 1-dim*.55;
    img.style.transform = "translateY("+(arrival*10)+"px) scale("+(1-.025*arrival-.018*selected)+")";
    if (i===2) img.style.outline = selected ? "3px solid rgb(255 129 86 / "+selected+")" : "";
  });
  submit.style.transform = "scale("+(1-.12*(ease(t,2.52,2.67)-ease(t,2.67,2.86)))+")";
  reveal.classList.toggle("targeted",t>=8.17 && t<9.3);
  move.classList.toggle("targeted",t>=17.52 && t<18.45);
  cursor(t);
}
function tick(now) {
  const before = time;
  if (prev!==undefined) time = (time + Math.min(now-prev,100)/1000)%duration;
  prev = now;
  if (!reduced.matches || time < before || cues.some(([at]) => before < at && time >= at)) render();
  frame = requestAnimationFrame(tick);
}
function playback() {
  cancelAnimationFrame(frame);
  prev = undefined;
  const label = paused ? "Play demo" : "Pause demo";
  toggle.setAttribute("aria-label",label);
  toggle.title = label;
  toggle.querySelector("use").setAttribute("href",paused ? "#play" : "#pause");
  if (visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
}
function seek(to) {
  time = to;
  prev = undefined;
  render();
}
toggle.onclick = () => { paused = !paused; playback(); };
examples.forEach((button,i) => button.onclick = () => choose(i));
chapters.forEach((button,i) => button.onclick = () => {
  selection++;
  seek(i ? (paused ? 12.7 : second) : (paused ? 3.48 : 0));
});
reduced.addEventListener("change", () => { paused = reduced.matches; render(); playback(); });
document.addEventListener("visibilitychange",playback);
new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio >= .3;
  playback();
}, {threshold:.3}).observe(stage);
new ResizeObserver(measure).observe(stage);
document.fonts.ready.then(measure);
measure();
})();
