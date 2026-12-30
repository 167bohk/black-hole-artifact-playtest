/* Dedicated worker for static hosts. All game logic comes from the built release. */
importScripts('./runtime/pyodide.js');
async function startGame(options) {
  const base=new URL('./runtime/',self.location.href).href;
  const [runtime,archive]=await Promise.all([loadPyodide({indexURL:base}),fetch('./frontier.pyz')]);
  if(!archive.ok)throw Error('Missing runtime');
  runtime.FS.writeFile('/tmp/frontier.pyz',new Uint8Array(await archive.arrayBuffer()));
  runtime.globals.set('intro',JSON.stringify(options));
  runtime.runPython(`
import sys, json
sys.path.insert(0,'/tmp/frontier.pyz')
from solo11 import Solo
game = Solo(json.loads(intro))
`);
  self.postMessage({ready:true});
  return runtime;
}
let pending;
onmessage=async ({data})=>{
  try{
    if(data.race){pending=startGame(data);await pending;return}
    const py=await pending;
    py.globals.set('request11',data.body);
    const response=py.runPython("game.turn(request11)");
    self.postMessage(JSON.parse(response));
  }catch(error){
    console.error(error);
    self.postMessage({error:true});
  }
};
