// Records one tab of a role browser as JPEG frames in <dir>, until the file <dir>/stop appears or the tab closes.
// Then writes <dir>/list.txt, from which ffmpeg makes the video.
// Not run directly: scripts/browser-as runs it as
//   node --experimental-websocket record.mjs <port> <tab id> <dir>
// The flag is for Node 20 and 21, where WebSocket is not yet on by default.
import fs from 'node:fs';

const [port, tab, dir] = process.argv.slice(2);
const ws = new WebSocket(`ws://127.0.0.1:${port}/devtools/page/${tab}`);
const times = []; // when each frame was shown, in seconds
const frame = (i) => `f${String(i).padStart(5, '0')}.jpg`;
let id = 0;
const send = (method, params = {}) => ws.send(JSON.stringify({ id: ++id, method, params }));

ws.onerror = () => {
  console.log(`ERROR cannot connect to tab ${tab} on port ${port}`);
  process.exit(1);
};
ws.onopen = () => {
  send('Page.startScreencast', { format: 'jpeg', quality: 80 });
  console.log('RECORDING');
};
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.method !== 'Page.screencastFrame') return;
  fs.writeFileSync(`${dir}/${frame(times.length)}`, Buffer.from(msg.params.data, 'base64'));
  times.push(msg.params.metadata.timestamp);
  send('Page.screencastFrameAck', { sessionId: msg.params.sessionId });
};

let done = false;
const finish = () => {
  if (done) return;
  done = true;
  if (times.length) {
    // The browser sends a frame only when the page changes, so each frame lasts until the next one.
    // A still page is cut to 4 seconds, so that a long wait does not fill the video.
    const lines = times.map((t, i) => {
      const seconds = Math.min(4, Math.max(0.02, (times[i + 1] ?? Date.now() / 1000) - t));
      return `file '${frame(i)}'\nduration ${seconds.toFixed(3)}`;
    });
    // ffmpeg ignores the duration of the last entry unless the file is listed once more.
    fs.writeFileSync(`${dir}/list.txt`, `${lines.join('\n')}\nfile '${frame(times.length - 1)}'\n`);
  }
  console.log(`STOPPED frames=${times.length}`);
  process.exit(0);
};
ws.onclose = finish;
setInterval(() => fs.existsSync(`${dir}/stop`) && finish(), 250);
