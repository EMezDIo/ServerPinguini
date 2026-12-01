import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = Fastify({ logger: true });


const StoragePath = path.join(__dirname, '../../Storage Proiect');
app.register(fastifyStatic, {
  root: StoragePath,
  prefix: '/storage/',
  decorateReply: false,
});

// 1. API Routes
app.get('/api/health', async () => {
  return { status: 'ok', message: 'Backend is running' };
});

app.post('/api/get-folders', async (request, reply) => {
  const { JSONpath } = request.body;
  let elements = [];
  //JSONpath = JSONpath.split(";")[0];
  let RequestedPath = path.join(StoragePath, JSONpath);
  const {error, stdout, stderr} = await execAsync(`ls -all "${RequestedPath}"`);
  try{
    let fisiere = stdout.split("\n");
    fisiere.shift(); // Remove the first line which is total
    fisiere.shift(); // Remove the second line which is total
    fisiere.shift(); // Remove the third line which is total
    fisiere.pop(); // Remove the last empty line

    fisiere.forEach((fisier) => {
      let detalii = fisier.replace(/\s+/g, " ").split(" ");let nume = "";
      if (detalii.length > 9) {
          for(let i = 8; i < detalii.length; i++) {
              nume += detalii[i] + " ";
          }
      }
      else{
          nume = detalii[8];
      }
      if(nume[nume.length - 1] === " "){
          nume = nume.slice(0, -1);
      }
      //console.log(detalii);
      let element = {
          "nume": nume,
          "tip": detalii[0].startsWith("d") ? "folder" : "file",
          "marime": detalii[4],
          "dataModificare": new Date(detalii[5] + " " + detalii[6] + " " + detalii[7])
      };
        elements.push(element);
    });
    console.error(`stderr: ${stderr}`);
    return reply.code(200).send({ elements });
  }catch (error) {
    console.error(`exec error: ${error}`);
    return reply.code(500).send({ error: 'Failed to retrieve folders' });
  }
  
});

app.post('/api/get-drives',async (request, reply) => {
  let MountPoints = [];
  let drives = [];
  let RequestedPath = path.join(__dirname, "../../MountedDevices");
  const {stdout, stderr} = await execAsync(`ls "${RequestedPath}"`);
  MountPoints = stdout.split("\n");
  MountPoints.pop();
  console.log(MountPoints);
  try{
    for (const MountPoint of MountPoints) {
      let RequestedPath = path.join(__dirname, "../../MountedDevices", MountPoint);
      const {stdout, stderr} = await execAsync(`df -h "${RequestedPath}"`);
      let detalii = stdout.split("\n")[1].replace(/\s+/g, " ").split(" ");
      let use = detalii[4].replace(/[^\d.]/g, '');
      let avail = detalii[1];
      let free = ((100 - parseFloat(use))*parseFloat(detalii[1].replace(/[^\d.]/g, ''))/100).toString()+detalii[1][detalii[1].length-1];

      if(detalii[5] !== "/"){
        drives.push({MountPoint, use, avail, free});
      }
    }
    return reply.code(200).send({ drives });
  }catch (error) {
    console.error(`exec error: ${error}`);
    return reply.code(500).send({ error: 'Failed to retrieve drives' });
  }
});

// 2. Serve compiled Angular static files
const angularDistPath = path.join(__dirname, '../frontend/dist/frontend/browser');
app.register(fastifyStatic, {
  root: angularDistPath,
  prefix: '/',
});

// 3. SPA fallback for Angular routes (returns JSON 404 for unknown /api paths)
app.setNotFoundHandler((request, reply) => {
  if (request.url.startsWith('/api/')) {
    return reply.code(404).send({ error: 'API route not found' });
  }
  return reply.sendFile('index.html');
});

// Listen on 0.0.0.0 so it is accessible inside Docker or on Ubuntu
app.listen({ port: 8000, host: '0.0.0.0' }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
});

