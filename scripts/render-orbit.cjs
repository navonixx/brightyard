// Render the actual homepage components at fixed timestamps. Set ORBIT_PW and ORBIT_FFMPEG
// to a Playwright module and ffmpeg executable, then run with a local homepage serving.
const { chromium } = require(process.env.ORBIT_PW || "playwright");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const path = require("node:path");
const sharp = require("sharp");
const output = path.join(__dirname, "../public/brand");
async function render(browser, selector, name, width, height, seconds, property) {
  const page = await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  await page.goto(process.env.ORBIT_PREVIEW || "http://127.0.0.1:3405");
  await page.evaluate(async ({selector,width,height})=>{
    await document.fonts.ready;
    const shot=document.querySelector(selector).cloneNode(true);
    document.querySelector("main").inert=true;
    Object.assign(shot.style,{position:"fixed",inset:"0",width:width+"px",height:height+"px",zIndex:"2147483647",color:"#f5f5ff"});
    document.body.append(shot);
  },{selector,width,height});
  const shot=page.locator(selector).last();
  const encoder=spawn(process.env.ORBIT_FFMPEG||"ffmpeg",["-y","-loglevel","error","-f","image2pipe","-c:v","mjpeg","-framerate","24","-i","pipe:0","-c:v","libvpx-vp9","-b:v","1500k","-threads","4","-deadline","realtime","-cpu-used","6",path.join(output,name+".webm")],{stdio:["pipe","ignore","inherit"]});
  const finished=once(encoder,"close");
  let pipeError;
  encoder.stdin.on("error",e=>{pipeError=e});
  try {
    for(let i=0;i<seconds*24;i++){
      await shot.evaluate((el,args)=>el.style.setProperty(args.property,String(args.value)),{property,value:property==="--cut"?i/(seconds*24-1):i/24});
      const bytes=await page.screenshot({type:"jpeg",quality:92});
      if(i===0)await sharp(bytes).webp({quality:90}).toFile(path.join(output,name+".webp"));
      if(pipeError || encoder.exitCode!==null)throw Error("Video encoder stopped");
      if(!encoder.stdin.write(bytes))await once(encoder.stdin,"drain");
    }
    encoder.stdin.end();
    const [code]=await finished;
    if(code!==0)throw Error("Encoding failed: "+code);
    console.log("Exported",name,width,height,seconds+"s");
  } finally {if(encoder.exitCode===null)encoder.kill();await page.close();}
}
(async()=>{const browser=await chromium.launch({channel:"chrome"});try{
  await render(browser,"[data-assembly]","orbit-opening",1280,720,7,"--time");
  await render(browser,"[data-film]","orbit-pendant-film",432,768,5,"--cut");
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
