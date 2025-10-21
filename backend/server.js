import express from 'express';
import { createServer } from 'node:http';
import { Server } from "socket.io";


const app = express();
const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
  },
});



const ROOM = 'group';


io.on('connection', (socket) => {
  console.log('a user connected', socket.id);

  socket.on('JoinRoom', async (userName) => {
    console.log(`${userName} is joining the group.`);
    await socket.join(ROOM);
    // send all the joined the group alert 
    // io.to(ROOM).emit("roomNotice", userName);

    // to send the name of join the group to others not me
    socket.to(ROOM).emit("roomNotice", userName);
  });

  socket.on('chatMessage', (msg)=>{
    socket.to(ROOM).emit("chatMessage", msg);

  } );
});

app.get('/', (req, res) => {
  res.send('<h1>Hello world</h1>');
});



server.listen(3232, () => {
  console.log('server running at http://localhost:3232');
});